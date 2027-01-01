"""Compile the stylised Hong Kong layer. Run from project root with Python,
NumPy, Pillow and SciPy. Pass the Paulkit/HKMap json/ folder as argv[1].
The existing sz/dem.bin supplies northern relief. No network access required.
"""
from pathlib import Path
import sys, math, json, gzip, struct, random, collections
from math import sin,cos,sqrt,radians,pi,hypot
import numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw, ImageFont
base=Path('dist') if Path('dist/sz').is_dir() else Path('.')
out=base/'hk';out.mkdir(exist_ok=True)
def dump(o):return json.dumps(o,separators=(',',':'),ensure_ascii=False)
def zipdata(b):return gzip.compress(b,compresslevel=9,mtime=0)
def put(name,b):(out/(name+'.bin')).write_bytes(zipdata(b if isinstance(b,bytes) else dump(b).encode()))
def projection(lat,lon,lat0=22.36,lon0=114.13):
 s=sin(radians(lat0));c=cos(radians(lat0));e=.00669437999014132
 n=6378137/sqrt(1-e*s*s)
 v=radians(lat);u=radians(lon-lon0);a=6378137/sqrt(1-e*sin(v)**2)
 return (a*cos(v)*sin(u),c*a*(1-e)*sin(v)-s*a*cos(v)*cos(u)+n*e*s*c)
P=projection;mx=32768;mz=24576
def pix(pt,res=32):return ((pt[0]+mx)/res,(pt[1]+mz)/res)
polys=[]
def collect(g):
 for child in g.get('geometries',[]):collect(child)
 if g['type']=='MultiPolygon':polys.extend(g['coordinates'])
 if g['type']=='Polygon':polys.append(g['coordinates'])
src=Path(sys.argv[1])
if src.is_file():polys=json.load(src.open())
else:
 for f in sorted(src.glob('*.json')):
  if f.name!='cn.json':
   for row in json.load(f.open())['features']:collect(row['geometry'])
mask=Image.new('L',(mx//16+1,mz//16+1))
painter=ImageDraw.Draw(mask)
for poly in polys:
 for k,ring in enumerate(poly):
  painter.polygon([pix(P(round(lat,6),round(lon,6))) for lon,lat,*_ in ring],fill=0 if k else 1)
# Fill small gaps in the historical reclamation boundaries.
for coords in [[(22.305,114.038),(22.32,114.043),(22.318,114.055),(22.308,114.049)],[(22.28,114.153),(22.288,114.157),(22.285,114.169),(22.28,114.177)],[(22.304,114.153),(22.311,114.154),(22.308,114.169),(22.301,114.165)],[(22.319,113.889),(22.34,113.906),(22.329,113.952),(22.308,113.944)]]:
 painter.polygon([pix(P(*pt)) for pt in coords],1)
for lat,lon,r in [(22.2936,114.16958,85),(22.2942,114.174,55),(22.28524,114.16152,124),(22.2831,114.1731,154),(22.3196,114.1984,225)]:
 x,y=pix(P(lat,lon));d=r/32;painter.ellipse((x-d,y-d,x+d,y+d),1)
land=nd.binary_closing(np.asarray(mask),iterations=1)
zz,xx=np.ogrid[-mz:mz+1:32,-mx:mx+1:32]
h=np.zeros(land.shape)
# Ridges on Hong Kong Island, Lantau and the outlying islands.
for lat,lon,top,wx,wz,angle in [
 (22.2759,114.1454,552,1910,1060,7),(22.269,114.1525,485,1700,940,20),
 (22.261,114.144,450,1400,1450,0),(22.274,114.1304,315,1310,1460,30),
 (22.263,114.177,465,2310,1310,0),(22.257,114.191,430,2020,2100,0),
 (22.256,114.21,530,2300,1900,15),(22.28,114.212,485,2020,1360,0),
 (22.265,114.232,332,1920,2100,30),(22.24,114.203,360,1000,1960,-30),
 (22.249,114.165,286,970,1180,0),(22.231,114.228,275,1120,1780,-35),
 (22.257,113.921,934,2410,1620,37),(22.256,113.906,475,2100,1810,0),
 (22.25,113.891,420,2100,1540,22),(22.258,113.883,430,1600,960,-49),
 (22.257,113.858,400,1900,1750,30),(22.235,113.87,460,2100,1110,0),
 (22.262,113.952,868,2610,1610,20),(22.279,113.982,690,2300,1940,-20),
 (22.29,114.014,433,2100,1830,0),(22.308,114.004,468,1820,1240,-10),
 (22.33,114.012,325,1270,1550,0),(22.202,114.142,350,1300,1600,12),
 (22.227,114.117,220,1350,1700,-22),(22.3,114.293,345,1470,1960,14),
 (22.314,114.224,220,1200,700,-20),(22.32,114.239,370,1360,890,-45)]:
 x,z=P(lat,lon);a=radians(angle);i,j=map(int,pix((x,z)));r=int(max(wx,wz)*2.7/32)
 sub=np.s_[max(0,j-r):j+r,max(0,i-r):i+r];X=xx[:,sub[1]]-x;Z=zz[sub[0],:]-z
 m=((X*cos(a)+Z*sin(a))/wx)**2+((Z*cos(a)-X*sin(a))/wz)**2
 h[sub]=np.maximum(h[sub],top*np.exp(-m)*(1+.065*np.sin(X/245)*np.sin(Z/213)))
# Reproject the overlapping terrain sample grid from Shenzhen.
sz=np.frombuffer(gzip.decompress((base/'sz/dem.bin').read_bytes()),dtype='<i2').reshape(-1,3329).cumsum(axis=1)*.25
dx,dz=P(22.36,114.13,22.62,114.185)
off=round((mz-32768-dz)/32)
u,v=np.broadcast_arrays((xx+dx+53248)/32,(zz[off:]+dz+32768)/32)
high=nd.map_coordinates(sz,[v,u],order=1,mode='nearest')
# Keep the visible Shenzhen shore beyond the river so that Deep Bay
# opens out on the west, rather than turning the mainland into an island.
land[off:] |= (zz[off:]>12700)&(high>0)&(xx> -23800)
h[off:]=np.maximum(h[off:],high*np.clip((zz[off:]+dz+32768)/480,0,1))
h*=np.clip(nd.distance_transform_edt(land)/7,0,1)
# Give the principal built-up waterfronts and runways level ground.
for lat,lon,rx,rz in [(22.285,114.165,2350,765),(22.2815,114.177,2060,565),(22.282,114.188,1140,685),(22.288,114.204,1840,542),(22.286,114.215,970,696),(22.319,113.919,3520,1550),(22.316,114.171,1020,3510),(22.299,114.17,1370,1340),(22.304,114.16,840,1110),(22.293,114.17,910,480)]:
 x,z=P(lat,lon);h*=np.clip((np.hypot((xx-x)/rx,(zz-z)/rz)-1)*1.7,0,1)
# Keep the promenade on the water and grade the beach down to the sand.
old_height=np.where(land,np.maximum(4,np.rint(h/2)*2),-1)
xq,zq=P(22.29293,114.17403)
waterfront=(abs(xx-xq)<296)&(zz<zq)&(zz>zq-306)
land[waterfront]=False
xb,zb=P(22.236,114.196)
h*=np.clip((np.hypot((xx-xb)/340,(zz-zb)/162)-1)*.68,0,1)
h=np.where(land,np.maximum(4,np.rint(h/2)*2),-1)
def level(x,z,grid=h):
 i,j=map(round,pix((x,z)))
 return grid[j,i] if 0<=j<h.shape[0] and 0<=i<h.shape[1] else -1
m=(h*4).astype('<i2');m[:,1:]=np.diff(m,axis=1)
put('dem',m.tobytes())
cover=np.where(land,np.where(h>34,8,0),7).astype('uint8')
put('land',cover[:-1,:-1].repeat(2,0).repeat(2,1).tobytes())
rng=random.Random(852)
def rec(k,b,m,pts):
 x,z=np.mean(pts,axis=0);i=int((x+mx)//4096);j=int((z+mz)//4096)
 if not(0<=i<16 and 0<=j<12):return
 buf=cells[i+j*16];cx=i*4096+2048-mx;cz=j*4096+2048-mz
 q=[(round((x-cx)*4),round((z-cz)*4)) for x,z in pts]
 buf.extend(struct.pack('<BBHBhh',k,b,m,len(q),*q[0]))
 for a in q[1:]:buf.extend(struct.pack('<bhh',-128,*a))
 counts[k]+=1
cells=collections.defaultdict(bytearray);counts=collections.Counter();towers=[]
streets=[''];search=[];roads=[]
def road(a,b,k,name=''):
 if name not in streets:
  streets.append(name);search.append([len(streets)-1,*map(round,a)])
 rec(k,2 if k<6 else 0,streets.index(name),[a,b]);roads.append((pix(a),pix(b),k))
# Landmark shells, street sets and their camera approaches are left empty.
reserve=[(*P(x,z),r) for x,z,r in [
 (22.285,114.159,104),(22.2853,114.1616,230),(22.2793,114.1615,91),(22.2802,114.1594,87),(22.28,114.1636,66),
 (22.2935,114.1695,175),(22.294,114.174,155),(22.2948,114.1748,116),(22.2828,114.1729,255),(22.28,114.173,85),
 (22.3186,114.17,132),(22.3068,114.1698,117),(22.2804,114.1846,144),(22.3049,114.1602,148),(22.3041,114.1648,211),
 (22.2843,114.2127,125),(22.323,114.198,165),(22.3195,114.1985,208),(22.2711,114.15,105),(22.2935,114.1712,110),
 (22.2869,114.1595,155),(22.382,114.188,181),(22.371,114.115,130),(22.236,114.196,158)]]
# District blocks in local metres. The scenery is illustrative, not a cadastral map.
districts=[
 (22.28155,114.159,17,5,116,100,14,176,'干诺道中'),(22.2857,114.1445,11,4,106,91,12,111,'德辅道西'),
 (22.2823,114.131,9,3,102,95,-19,116,'坚尼地城'),(22.2787,114.1753,10,4,111,104,0,141,'轩尼诗道'),
 (22.28,114.185,6,5,107,96,3,114,'怡和街'),(22.29,114.199,12,3,110,100,-11,144,'英皇道'),
 (22.286,114.214,8,3,106,89,0,133,'太古城道'),(22.265,114.237,7,5,110,108,-26,120,'柴湾道'),
 (22.29815,114.172,10,6,110,95,-9,82,'梳士巴利道'),(22.306,114.1712,9,5,106,94,-8,93,'佐敦道'),
 (22.316,114.17,9,7,94,95,-8,93,'亚皆老街'),(22.328,114.1635,9,6,112,105,21,78,'长沙湾道'),
 (22.34,114.15,8,4,130,126,29,115,'荔枝角道'),(22.308,114.187,6,6,119,95,-14,97,'红磡道'),
 (22.32,114.1875,5,5,115,110,-12,80,'马头围道'),(22.334,114.194,10,5,135,117,10,106,'太子道东'),
 (22.335,114.212,9,4,110,98,8,108,'彩虹道'),(22.314,114.222,8,5,114,117,-24,119,'观塘道'),
 (22.311,114.261,8,5,145,143,-11,133,'将军澳'),(22.333,114.26,5,5,142,138,14,143,'宝琳'),
 (22.302,114.162,4,5,129,120,0,177,'柯士甸道西'),(22.317,114.157,4,5,136,113,-4,154,'海辉道'),
 (22.373,114.115,9,6,134,127,14,140,'青山公路'),(22.358,114.131,5,6,133,117,-1,96,'葵涌道'),
 (22.36,114.104,5,5,115,116,21,142,'青衣路'),(22.382,114.188,6,5,139,125,40,118,'沙田正街'),
 (22.395,114.205,5,5,155,132,32,113,'火炭'),(22.424,114.233,6,4,145,132,20,121,'马鞍山'),
 (22.451,114.169,8,4,149,148,0,90,'大埔'),(22.505,114.129,7,4,140,125,-30,99,'上水'),
 (22.445,114.029,8,4,115,128,13,98,'元朗'),(22.458,114.001,5,6,155,134,5,136,'天水围'),
 (22.394,113.975,6,7,140,151,-10,127,'屯门'),(22.29,113.944,6,4,138,154,21,141,'东涌'),
 (22.519,113.94,8,5,144,151,0,164,'深圳湾'),(22.535,114.05,10,6,145,136,0,206,'福田'),(22.537,114.117,6,5,143,140,0,134,'罗湖'),
 (22.249,114.154,5,4,127,124,0,97,'香港仔'),(22.233,114.195,4,3,129,110,-14,65,'浅水湾道'),
 (22.38,114.271,4,3,104,87,0,32,'西贡'),(22.268,114.001,3,3,96,89,24,28,'梅窝'),
 (22.217,114.029,3,4,88,77,13,21,'长洲'),(22.246,114.17,4,3,111,120,13,101,'黄竹坑')]
occupied=set()
for lat,lon,n,m,w,d,deg,peak,name in districts:
 X,Z=P(lat,lon);a=radians(deg);cs=cos(a);sn=sin(a)
 def Q(i,j):return (X+cs*i-sn*j,Z+sn*i+cs*j)
 for i in range(-n,n):
  for j in range(-m,m):
   x,z=Q(w*(i+.5),d*(j+.5));y=level(x,z,old_height)
   if y<0 or y>85:continue
   if (round(x/85),round(z/85)) in occupied:continue
   occupied.add((round(x/85),round(z/85)))
   for a,b,wide in [(Q(i*w,j*d),Q(i*w+w,j*d),j==0),(Q(i*w,j*d),Q(i*w,j*d+d),i==0)]:
    if 0<level(*a)<72 and 0<level(*b)<72 and not any(hypot(a[0]-u,a[1]-v)<r*.68 for u,v,r in reserve):road(a,b,2 if wide else 5,name if wide and a[1]==Q(i*w,0)[1] else '')
   for sx,sz in [(.285,.29),(.71,.72),(.705,.29),(.285,.707)]:
    if rng.random()<.185:continue
    cx,cz=Q((i+sx)*w,(j+sz)*d)
    if any(hypot(cx-u,cz-v)<r for u,v,r in reserve):continue
    l=w*rng.uniform(.112,.17);b=d*rng.uniform(.119,.167)
    pts=[Q((i+sx)*w+u*l,(j+sz)*d+v*b) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    hs=[level(*p,old_height) for p in pts]
    if min(hs)<1 or max(hs)-min(hs)>19:continue
    height=round(peak*(.22+.85*rng.random()**1.55))
    tall=height>=98 and rng.random()<.78
    if min(level(*p) for p in pts)<1:continue
    rec(16,5 if peak>133 else 7,height*10,pts)
    if tall:towers.append([height,[[round(u*4),round(v*4)] for u,v in pts]])
put('streets',streets);put('search',search);put('grades',{});put('fronts',[]);put('towers',towers)
groups=collections.defaultdict(list)
for i,b in sorted(cells.items()):groups[(i%16)//3+(i//48)*6].append((i,zipdata(bytes(b))))
for k,records in groups.items():
 head=bytearray(struct.pack('<I',len(records)));body=bytearray()
 for i,b in records:head.extend(struct.pack('<III',i,4+12*len(records)+len(body),len(b)));body.extend(b)
 (out/f'pack{k}.bin').write_bytes(head+body)
(out/'index.json').write_text(dump(dict(cells=sorted(cells),extent=[mx,mz],counts=dict(counts),streets=len(streets)-1,towers=len(towers))))
print(counts,len(towers),len(streets)-1)
def image(rgb):return Image.fromarray(rgb[:-1,:-1][::-1].astype('uint8'))
rgb=np.where(land[...,None],np.where(h[...,None]>38,[156,201,152],[237,233,211]),[115,181,212])
chart=image(rgb);pen=ImageDraw.Draw(chart)
for p,q,k in roads:
 pen.line([p[0],mz//16-p[1],q[0],mz//16-q[1]],fill='#ffffff' if k==5 else '#f3bf52',width=1 if k==5 else 2)
chart.save(out/'road.webp',quality=86)
z,x=np.gradient(nd.gaussian_filter(h,2));light=np.clip(1+.022*(z-x),.54,1.21)
tint=np.where(land[...,None],np.where(h[...,None]>45,[74,121,75],[172,170,143]),[49,117,155])
image(tint*light[...,None]).save(out/'relief.webp',quality=72)
font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',18,index=4)
glyphs={}
for ch in sorted(set('香港尖沙咀九龍維多利亞海港冰室茶餐廳旺角彌敦道廟街金魚街霓虹士多美食燒味新記麵家絲襪奶茶菠蘿油港式蛋撻街市天星小輪中環碼頭銅鑼灣時代廣場啟德空港國際金融中心銀行西山頂凌霄閣機場旅客大樓赤鱲角重慶大廈怪獸大廈北角皇后大路軒尼詩道音像行攝影器材鮮花永安藥房老字號玉器南洋照相館交通電車跑馬地上環叮叮太平山海景茶座沙田城門河青馬大橋天壇大佛金紫荊會議展覽海旁觀景台東鐵線渡輪深港快線車站荃灣中心藝術博物館購物公園')):
 im=Image.new('1',(20,20));ImageDraw.Draw(im).text((10,10),ch,font=font,fill=1,anchor='mm')
 glyphs[ch]=[sum(int(c)<<j for j,c in enumerate(row)) for row in np.array(im)]
put('signs12',glyphs)
