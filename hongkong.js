import {drawParks} from './hkparks.js?v=25'
export {gardenGrade,reserved} from './hkparks.js?v=25'
// Hong Kong street studies. Individual buildings, sets and ferries are
// original stylised models. Projected coordinates and dimensions are in metres.
import {studio,T,steel,pearl,ink,glass,gold} from './architecture.js?v=23'
import {inscription} from './storefronts.js?v=23'
import {projectLL} from './earth.js?v=21'
import {quad,face,tint} from './engine.js?v=23'
import {oval,bush} from './losangeles.js?v=23'
const {sin,cos,PI,abs,min,max,sqrt,atan2,hypot}=Math
const red=0xce3a40,jade=0x127460,mint=0x58e3ce,pink=0xff5089,amber=0xffbd56,navy=0x12364d,sand=0xeed6a9,sky=0x65caff
const at=(lat,lon,a,draw,range=3300,level)=>({...projectLL(lat,lon),a,draw,range,level})
const sites=[
 at(22.285,114.159,0,f=>crown(f,413,37,'IFC'),14800),
 at(22.3049,114.1602,.08,f=>crown(f,484,39,'ICC'),14800),
 at(22.2793,114.1615,.21,bank,13400),
 at(22.2802,114.1594,.11,exoskeleton,8900),
 at(22.28,114.1636,.45,f=>crown(f,283,27,'CK'),9400),
 at(22.28,114.173,0,plaza,12400),
 at(22.2828,114.1729,-.1,convention,7800),
 at(22.28528,114.16151,.1,wheel,6700),
 at(22.29357,114.16958,0,clock,4100),
 at(22.29299,114.17403,0,promenade,4300,4),
 at(22.2948,114.1748,.12,arcade,5500,4),
 at(22.28974,114.1647,0,f=>ferry(f,true),4100,0),
 at(22.29018,114.1702,.79,f=>ferry(f,false),3350,0),
 at(22.2911,114.16698,-.77,junk,4400,0),
 at(22.28685,114.15948,PI,terminal,3850,4),
 at(22.29331,114.16871,0,terminal,3850,4),
 at(22.2711,114.15,-.42,peak,7000),
 at(22.31862,114.17,.14,f=>street(f,'neon'),1470,4),
 at(22.3068,114.1698,.14,f=>street(f,'market'),1470,4),
 at(22.2804,114.1846,-1.52,f=>street(f,'tram'),1700,4),
 at(22.28428,114.2127,0,courtyard,2700,4),
 at(22.3041,114.1648,0,station,4100),
 at(22.3195,114.1985,.28,stadium,5600),
 at(22.323,114.198,0,f=>crown(f,196,34,'AIRSIDE'),5400),
 at(22.255,113.905,PI,buddha,5100),
 at(22.312,113.934,.21,airport,10100,4),
 at(22.382,114.188,-.57,f=>twin(f,128,'SHA TIN'),4550),
 at(22.371,114.115,.09,f=>twin(f,308,'TSUEN WAN'),7100),
 at(22.236,114.196,.28,beach,2450,4),
 at(22.3521,114.187,.28,rock,4600),
 at(22.53664,114.050355,.12,f=>crown(f,599,35,'PAFC'),11500),
 at(22.517785,113.94161,0,f=>f.ring(0,0,0,39,39,392,glass,45,5,5,20),10800)
]
function link(lat1,lon1,lat2,lon2,h,r,deep=false){
 const p=projectLL(lat1,lon1),q=projectLL(lat2,lon2),x=(p.x+q.x)/2,z=(p.z+q.z)/2
 const len=hypot(q.x-p.x,q.z-p.z),a=atan2(q.z-p.z,q.x-p.x)
 sites.push({x,z,a,draw:f=>bridge(f,len,h,r,deep),range:8400,level:0})
}
link(22.3508,114.058,22.3563,114.0794,62,688)
link(22.4629,113.9692,22.5023,113.9379,16,870,true)
export function drawHongKong(H,dist,local){
 drawParks(H,dist,local)
 for(const {x,z,a,draw,range,level} of sites){
  const D=dist(x,z)
  if(D<range)studio([x,z,0,a,draw],level==null?H:()=>level,D,local)
 }
}
function crown({slab,solid,beam,ring,text,D,hit},h,r,id){
 const icc=id==='ICC'
 const podium=id==='AIRSIDE'?32:14
 solid(0,0,-6,r*2.64,r*2.28,podium+6,steel,51)
 const n=icc?4:8
 for(let j=0;j<n;j++){
  const a=podium+(h-podium)*j/n,b=podium+(h-podium)*(j+1)/n,w=r*(1-j*(icc?.023:.034))
  if(icc){
   solid(0,0,a,w*2,w*1.9,b-a,0x6493ae,45)
   for(const s of [-1,1])slab(s*w,0,a,1.3,w*1.92,b-a,steel)
  }else hit(ring(0,0,a,w,w,b-a,0x6290aa,45,w*.993,w*.993,12),b)
  if(D<6000){
   for(let k=0;k<12;k++){
    const u=icc?w*max(-1,min(1,cos(k*T/12)*1.414)):cos(k*T/12)*w
    const v=icc?w*.95*max(-1,min(1,sin(k*T/12)*1.414)):sin(k*T/12)*w
    beam([u,v,a],[u,v,b+(j===n-1&&!icc?9:0)],.62,k%3?steel:pearl,k%3?0:4)
   }
   if(icc)slab(0,0,b-1,w*2+.6,w*1.9+.6,1.2,pearl,4)
   else ring(0,0,b-1,w+.45,w+.45,1.2,pearl,4,w+.45,w+.45,12,false)
  }
 }
 for(let s of [-1,1])text(id,0,s*(icc?r*.91:r*.775),h-26,7,pearl,4,s===1?0:PI)
}
function bank({P,beam,slab,solid,hit}){
 // Four triangular prisms with staggered ends and diagonal facade bracing.
 const p=[[-28,-28],[28,-28],[28,28],[-28,28]],q=[162,219,275,316]
 solid(0,0,-4,64,64,24,navy,51)
 for(let j=0;j<4;j++){
  const a=p[j],b=p[(j+1)%4],h=q[j],v=(u,k)=>P(...u,k)
  const A=v(a,h-47),B=v(b,h),C=P(0,0,h)
  hit([A,B,C],h)
  quad(v(a,20),v(b,20),B,A,0x245271,51)
  quad(v(a,20),P(0,0,20),C,A,0x43839d,45)
  quad(v(b,20),P(0,0,20),C,B,0x356681,45)
  face(A,B,C,0x88b2c5)
  for(const u of [a,b]){
   beam([...u,20],[...u,u===a?h-47:h],.97,pearl,4)
   beam([...u,u===a?h-47:h],[0,0,h],.65,pearl,4)
  }
  for(let i=0;i<=j+2;i++){
   const m=i%2?b:a,n=i%2?a:b,step=(h-20)/(j+3)
   beam([...m,20+i*step],[...n,20+(i+1)*step-(i===j+2&&n===a?47:0)],1.28,pearl,4)
  }
  beam([...a,h-47],[...b,h],1.04,pearl,4)
 }
 for(let k of [-1,1])beam([-18,11+k*2,291],[-18,11+k*2,365],.68,steel,0,.3)
}
function exoskeleton({solid,slab,beam}){
 for(let j=-1;j<=1;j++){
  const x=j*28,h=j===0?178:140
  solid(x,0,0,27,41,h,glass,51)
  for(let s of [-1,1]){
   slab(x-13,s*22,0,3.4,4,h+5,steel)
   for(let y=22;y<h-10;y+=28){
    slab(x,s*22,y,29,2,1.05,pearl)
    for(let k of [-1,1])beam([x+13*k,s*22,y],[x,s*22,y+8],.84,steel)
   }
  }
 }
}
function plaza({ring,beam,hit}){
 hit(ring(0,0,-5,43,43,310,0x629399,45,42,42,6),305)
 ring(0,0,305,42,42,41,0xccad74,0,3,3,6)
 for(let j=0;j<6;j++){
  const t=j*T/6;beam([43*cos(t),43*sin(t),0],[42*cos(t),42*sin(t),305],.88,gold,4)
 }
 for(let j=0;j<4;j++)ring(0,0,276+j*6,42.8,42.8,2,[mint,gold,pink,sky][j],4,42.8,42.8,6,false)
 beam([0,0,335],[0,0,374],1,gold,4,.41)
}
function convention({solid,slab,P,beam,ring}){
 solid(0,0,-9,263,184,43,glass,51)
 slab(0,0,27,290,187,6.8,pearl)
 for(let j=-2;j<=2;j++){
  const point=(t,u)=>P(t*154,-83+j*41+u*47+30*t*t,42+25*(1-t*t)+17*sin(pi*u)-10*abs(j))
  const pi=PI
  for(let i=0;i<24;i++)for(let k=0;k<8;k++){
   const t=i/12-1,a=k/8
   quad(point(t,a),point(t+1/12,a),point(t+1/12,a+.125),point(t,a+.125),tint(0xe6edf3,.87+.12*cos(a*PI)))
  }
 }
 for(let i=-10;i<=10;i++)beam([i*13,-94,0],[i*13,-94,32],.8,pearl)
 ring(0,-132,0,11,11,2,steel)
 for(let i=0;i<5;i++)beam([0,-132,2],[2*cos(i*T/5),-132+2*sin(i*T/5),8],1.1,gold,4,1.7)
}
function wheel({P,line,beam,slab,ring,near}){
 const rim=(t,r,s)=>[cos(t*T)*r,s,32+sin(t*T)*r]
 for(let s of [-1,1]){
  for(let r of [27,29])line(t=>P(...rim(t,r,s)),56,.22,r===27?pearl:red,4)
  for(let k of [-1,1])beam([k*14,s*5,0],[0,s*1.5,32],.85,pearl)
 }
 for(let i=0;i<42;i++){
  const [u,v,h]=rim(i/42,29,0)
  beam([0,0,32],[u,v,h],.084,pearl)
  slab(u,0,h-1.14,2.17,2.24,1.87,red)
  slab(u,0,h-.82,2.22,2.26,1.05,navy)
  slab(u,0,h+.76,2.29,2.31,.22,amber,4)
 }
 beam([0,-2,32],[0,2,32],2.87,red,4)
 if(near)for(let s of [-1,1])for(let j=0;j<6;j++){
  const u=s*(19+3*j),v=10+j*10
  slab(u,v,-.1,.25,.25,5,ink)
  ring(u,v,4.7,.44,.44,.7,gold,4,.5,.5,12)
 }
}
function clock({slab,solid,beam,line,P,near,tree}){
 solid(0,0,-2,9.35,9.35,36,0xb46342)
 for(let y of [3,8,17,26,32,34])slab(0,0,y,10,10,.5,sand)
 for(let s of [-1,1])for(let k of [-1,1])slab(4.35*s,4.35*k,0,1,1,35.5,pearl)
 for(let y of [34,41,42])slab(0,0,y,11,11,.68,pearl)
 slab(0,0,35,9,9,6,0x964b37)
 for(let j=0;j<4;j++){
  const a=j*PI/2,q=(x,y,d=4.87)=>[x*cos(a)+d*sin(a),-x*sin(a)+d*cos(a),y]
  for(let i=-1;i<=1;i++)beam(q(i*2.3,35),q(i*2.3,41),.5,pearl)
  beam(q(0,29.4,4.69),q(0,29.4,4.92),2.12,cream(),4)
  line(t=>P(...q(2.04*cos(T*t),29.4+2.04*sin(T*t),5)),28,.11,ink)
  for(let k=0;k<12;k++){
   const d=r=>q(r*cos(k*T/12),29.4+r*sin(k*T/12),5.03)
   beam(d(1.7),d(2),.071,ink)
  }
  beam(q(0,29.4,5.06),q(1.36,30.3,5.06),.1,ink);beam(q(0,29.4,5.06),q(-1,30.1,5.06),.12,ink)
 }
 for(let i=0;i<9;i++)slab(0,0,42.68+i*.31,10-i,10-i,.32,0x315147)
 beam([0,0,45],[0,0,51],.12,steel)
 if(near)for(let s of [-1,1])for(let i=0;i<5;i++)tree(s*17,-i*11,10+i%2*3)
}
function cream(){return 0xffefd0}
function promenade({slab,roof,local,near,sign,beam,P}){
 slab(0,0,-4.8,433,39,5.04,0xcdb799)
 roof(local,0,0,.24,433,39)
 for(let v of [18.25,19.25])slab(0,v,1.21,432,.1,.09,steel)
 for(let i=-36;i<=36;i++){
  slab(i*6,18.25,.24,.1,.11,1.07,steel)
  if(near){
   slab(i*6,0,.25,.035,36,.016,0xb59a80)
   slab(i*6,18.25,.48,5.95,.06,.065,steel)
   if(i%4===0){
    slab(i*6,-8,.23,.26,.26,5.8,ink)
    slab(i*6,-7.6,5.89,.28,1.25,.13,gold,4)
   }
  }
 }
 // Tea room is integrated into a small cantilevered quay pavilion.
 slab(11.3,-90.8,11.35,25,18,.65,0x315768)
 roof(local,11.3,-90.8,12,25,18)
 for(let u of [2,20])for(let v of [-96,-85])slab(u,v,-1,.64,.64,13,steel)
 sign('星光大道',-24,14.68,1.03,1.47,gold)
 slab(-24,14.9,.24,10,.37,1.85,navy)
}
function arcade({solid,slab,ring,beam,text,near}){
 solid(0,0,-2,134,80,44,0x986a46,51)
 solid(16,0,41,57,45,206,0x548aa5,45)
 for(let j=0;j<8;j++){
  slab(0,42+j*.38,5+j*4.61,136,4,.45,gold,4)
  for(let i=-13;i<=13;i++)beam([i*5,44+j*.38,5+j*4.61],[i*5+(j%2?-3:3),44+j*.38,9.6+j*4.61],.27,0xca945e)
 }
 slab(0,48.8,14,45,.71,10,ink)
 text('K11 MUSEA',0,49.31,16,5.66,pearl)
 for(let j=0;j<5;j++)ring(16,0,244+j*1.21,35-j,26-j,1.2,steel,0,34-j,25-j,32)
}
function ferry({slab,beam,roof,local,near,P,text},onBoard){
 const green=0x147551
 for(let j=-6;j<=6;j++){
  const w=11.5-abs(j)**3*.027
  slab(0,j*3.1,-.5,w,3.12,3,green)
  slab(0,j*3.1,2.49,w+.25,3.12,.24,sand)
  for(let s of [-1,1]){
   slab(s*w*.49,j*3.1,2.7,.12,.16,1.07,pearl)
   if(j<6)beam([s*w*.49,j*3.1,3.74],[s*(11.5-abs(j+1)**3*.027)*.49,(j+1)*3.1,3.74],.062,pearl)
  }
 }
 roof(local,0,0,2.73,10.1,31)
 const v=onBoard?-8.3:0
 slab(0,v,2.74,10.5,13,.94,pearl)
 slab(0,v,3.68,10.4,13,1.3,navy,51)
 slab(0,v,4.98,11.3,14,.31,pearl)
 roof(local,0,v,5.29,11.3,14)
 for(let s of [-1,1])for(let i=-4;i<=4;i++)slab(s*5.2,v+i*1.51,3.6,.1,.12,1.41,pearl)
 slab(0,v,5.2,2.64,3,3,green)
 slab(0,v,7.8,2.7,3,.59,ink)
 if(near){
  for(let j=-10;j<=10;j++)slab(.43*j,6,2.738,.019,14,.017,0xa98153)
  slab(0,14.75,3.72,8,.07,.09,pearl)
  for(let s of [-1,1])for(let j=1;j<=3;j++){
   slab(s*3.52,2.34*j,2.73,1.92,.63,.5,0x965232)
   slab(s*3.52,2.34*j-.32,3.21,1.92,.09,.41,jade)
  }
 }
}
function junk({slab,beam,P}){
 for(let j=0;j<6;j++)slab(0,0,j*.47,5.6+j*.57,23+j*1.65,.52,j%2?0x673c29:0x462221)
 for(let [v,h,w] of [[-10,14,6],[-1,24,10],[10,18,8]]){
  beam([0,v,2],[0,v,h+3],.21,ink)
  const pt=(t,q)=>P(q*sin(pi*t),v+q*(w*(1-.39*t)+2*sin(pi*t)),5+t*(h-3)-q*t*3),pi=PI
  for(let j=0;j<8;j++){
   quad(pt(j/8,0),pt(j/8,1),pt((j+1)/8,1),pt((j+1)/8,0),j%2?red:0xf1432a)
   beam([0,v,5+j*(h-3)/8],[0,v+w*(1-.39*j/8)+2*sin(pi*j/8),5+j*(h-6)/8],.08,ink)
  }
 }
}
function terminal({slab,roof,local,text,sign}){
 slab(0,0,-4.5,71,68,4.71,0xbaa182);roof(local,0,0,.21,71,68)
 for(let s of [-1,1]){
  slab(s*26,-4,.21,18,51,5,jade,51)
  slab(s*26,-4,5.2,19,52,.42,pearl)
  for(let i=-3;i<=3;i++)slab(s*17,6*i,.21,.4,.44,5.13,pearl)
  slab(s*34,0,1.16,.11,67,.15,pearl)
 }
 slab(0,-22,6,51,2,3.4,jade)
 sign('天星小輪',0,-23.08,7.28,1.7,pearl)
 text('STAR FERRY',0,-20.93,6.64,1.58,pearl)
}
function peak({P,slab,solid,roof,local,sign,beam}){
 solid(0,0,-14,46,34,45,steel,51)
 const point=(i,v)=>P(i,v,30+i*i*.0105)
 for(let i=-42;i<42;i+=3){
  for(let s of [-1,1])quad(point(i,s*21),point(i+3,s*21),P(i+3,s*21,49),P(i,s*21,49),glass,45)
  quad(point(i,21),point(i+3,21),point(i+3,-21),point(i,-21),pearl)
  beam([i,21,30+i*i*.0105],[i,21,49],.24,pearl)
 }
 slab(0,0,49,87,44,1.2,pearl);roof(local,0,0,50.2,87,44)
 sign('凌霄閣',0,21.4,42,3,gold)
 for(const v of [-21,21])slab(0,v,51.4,87,.13,.1,steel)
}
function street(f,kind){
 const {slab,solid,P,sign,ring,near,close,roof,local,beam}=f
 const tram=kind==='tram',market=kind==='market',w=tram?14:11
 slab(0,0,-.32,2*w,206,.48,0x414456,1);roof(local,0,0,.16,2*w,206)
 for(const s of [-1,1]){
  slab(s*(w-2),0,.16,4,206,.15,steel)
  for(let j=-6;j<=6;j++){
   const v=j*16,k=j+7+(s+1)*9,top=24+(k*17%34)+(tram?40:0)
   const col=[0xa9b9af,0x928c85,0xc39685,0x888d93,0xdecbb5][k%5]
   if(kind==='neon'&&s===1&&abs(j)<=1){
    solid(22,v,0,22,16,8,ink)
    slab(22,v,14,22,16,top-14,col,51)
    if(!j)continue
   }else solid(s*(w+10),v,0,20,15.98,top,col,51)
   if(!near)continue
   slab(s*(w-.15),v,.28,.4,15.7,4.3,navy,45)
   const c=[red,jade,0x1679ac,0xe67934,0x7f2253][k%5],neon=[amber,mint,cream(),sky,pink][k%5]
   for(let i=-2;i<=2;i++)slab(s*(w-.44),v+i*3.1,.24,.2,.21,4,steel)
   slab(s*(w-1.1),v,4,2.6,15.85,.54,c)
   slab(s*(w-2.45),v,4.12,.1,14,.13,neon,4)
   if(!close)continue
   for(let h=7;h<top-2;h+=4){
    slab(s*(w-.4),v,h,.9,15.4,.47,col)
    if(abs(j)<4)for(let i=-1;i<=1;i++)slab(s*(w-.7),v+4.7*i,h+.42,1.1,1.15,.79,steel)
   }
   if(kind==='neon'&&s===-1&&j===0){
    for(let k=-2;k<=2;k++){
     slab(-9.6,k*3.9,5.5,1.6,3.4,9+k*.63,[jade,red,navy,red,jade][k+2])
     const word=['燒味','美食','冰室','港式','奶茶'][k+2]
     for(let i=0;i<2;i++)inscription(word[i],...P(-8.74,k*3.9,11.4-i*2.5),f.angle+PI/2,2.15,k%2?cream():amber)
    }
    continue
   }
   const u=s*(w-3.7+(k%3)*.62),bottom=5+(k%4)*1.4
   const word=['美食','茶餐廳','香港','南洋','永安藥房','新記麵家','照相館','冰室','老字號','攝影器材','燒味','港式奶茶'][k%12]
   const hh=word.length*1.6+.6
   slab(u,v,bottom,2.1,.48,hh,c)
   for(const t of [-1,1]){
    slab(u+t*.94,v,bottom,.1,.54,hh,neon,4)
    slab((u+s*w)/2,v,bottom+hh*(.5+.4*t),abs(u-s*w),.15,.12,ink)
   }
   for(let i=0;i<word.length;i++)for(const side of [-1,1])inscription(word[i],...P(u,v+side*.28,bottom+hh-1.14-i*1.6),f.angle+(side<0?PI:0),1.37,neon)
   if(market){
    for(let i=-2;i<2;i++){
     const b=v+4*i
     solid(5*s,b,.2,2.4,3.8,.88,sand)
     slab(5*s,b,2.64,3.2,3.96,.2,i%2?red:jade)
     slab(6*s,b,1,.14,.13,1.8,steel)
     for(let l=-1;l<=1;l++)slab(4.7*s,b+l,1.12,1.4,.82,.22,neon)
    }
    beam([-w,v,6.4],[w,v,6.4],.041,ink)
    for(let i=-3;i<=3;i++){
     ring(2*i,v,5.42,.48,.48,.84,red,4,.41,.41,10)
     slab(2*i,v,5.3,.38,.38,.2,gold,4)
    }
   }
  }
  if(tram){
   for(const t of [-1,1])slab(1.7*s+.64*t,0,.17,.11,205,.04,steel)
   slab(1.7*s,0,6.4,.044,206,.044,ink)
  }
  for(let i=-12;i<=12;i++)slab(s*(tram?4.6:6.34),8*i,.17,.12,5,.01,gold)
 }
 if(!tram)return
 for(let i=-4;i<=4;i++)beam([-14,23*i,6.4],[14,23*i,6.4],.037,ink)
 solid(-1.7,29,.34,2.25,11.4,4.32,jade)
 for(let i of [1.28,3.3]){
  slab(-1.7,29,i,2.3,11.55,1.11,navy,45)
  for(let u of [-2.8,-.6])for(let j=-5;j<=5;j++)slab(u,29+j*1.14,i,.1,.1,1.15,sand)
  for(let u of [-2.73,-1.7,-.67])slab(u,34.79,i,.08,.1,1.09,sand)
 }
 slab(-1.7,29,4.61,2.4,11.72,.15,cream())
 beam([-1.7,29,4.7],[-1.7,25,6.4],.067,ink)
 for(let u of [-2.5,-.9])slab(u,34.77,.78,.22,.1,.2,gold,4)
 sign('上環',-1.7,34.81,2.83,.42,cream())
 f.text('120',-1.7,34.84,.86,.28,pearl)
}
function courtyard({slab,solid,near}){
 for(const s of [-1,0,1]){
  const block=(x,z,h,w,d,H,c,m=0,wall=false)=>(wall?solid:slab)(s?s*z:x,s?x:-z,h,s?d:w,s?w:d,H,c,m)
  block(0,23,0,44,14,63,0xbcb8a3,51,true)
  if(!near)continue
  for(let i=-5;i<=5;i++){
   const col=[0xaba497,0xc5846d,0x97af9e,0xede2b9,0xa3bbca][(i+6+s)%5]
   block(i*3.7,15,0,3.42,2.25,62,col)
   for(let j=1;j<18;j++){
    const h=j*3.42,x=i*3.7
    block(x,13.79,h,3,.32,1.95,(j*i)%7===0?sand:glass,(j*i)%7===0?4:45)
    block(x+.36,13.56,h,.095,.14,2,col)
    if((i*j)%3)block(x-.67,13.45,h-.67,1,.84,.62,steel)
   }
  }
 }
}
function station({P,solid,beam,slab,near}){
 solid(0,0,-5,273,189,22,glass,45)
 const arch=(i,j)=>[i,j,18+32*(1-(i/156)**2)*(1-(j/112)**2)+8*sin(i/62+j/59)]
 for(let i=-156;i<156;i+=13)for(let j=-112;j<112;j+=14){
  const a=arch(i,j),b=arch(i+13,j)
  quad(P(...a),P(...b),P(...arch(i+13,j+14)),P(...arch(i,j+14)),abs(i+j*.38)<38?glass:abs(i+j*.38)<77?pearl:0x629558)
  if(near)beam(a,b,.53,pearl)
 }
 slab(0,102,0,192,16,6,steel)
}
function stadium({ring,hit}){
 const top=ring(0,0,0,117,96,54,0x5183a8,45,145,116,64,false)
 ring(0,0,54,145,116,15,pearl,0,87,59,64,false)
 ring(0,0,69,87,59,-42,navy,0,58,35,48,false)
 ring(0,0,26,62,40,1,0x487d51)
 hit(top,69)
}
function buddha({ring,P,beam,slab,near}){
 const bronze=0x655239,robe=0x846642
 for(let i=0;i<4;i++)ring(0,0,i*3,34-i*5,34-i*5,3,i===3?gold:0x9a9184)
 for(let i=0;i<36;i++)slab(0,35+i*1.5,-i*.53-2,11,1.55,2,steel)
 const part=(u,v,y,w,h,d,c)=>oval(...P(u,v,y),w,h,d,c,near?22:10)
 part(0,1,15,12,3.6,8,robe)
 part(0,0,21,7,8.8,5,robe)
 part(0,0,32,3.93,5,3.78,bronze)
 part(0,-.5,34,4.2,3.65,3.9,ink)
 part(0,-.4,37.5,1.5,1.32,1.48,bronze)
 for(let s of [-1,1]){
  part(s*3.78,0,31,.66,2,.6,bronze)
  beam([s*4,0,25],[s*7,2,19],2.8,robe,0,2.25)
  beam([s*7,2,19],s<0?[-8,6,24]:[1,7,17],1.76,bronze,0,1.13)
 }
 part(-8,6,25,1.32,2.4,.65,bronze);part(0,7,17,2,.6,1.5,bronze)
 part(0,3.5,31,.57,.98,.64,bronze)
}
function airport({P,solid,slab,near,D,beam,text}){
 slab(0,0,-2,4300,2530,2.17,0x979893)
 for(let v of [-1180,-602,1100]){
  slab(0,v,.18,3870,81,.13,0x515965)
  for(let i=-18;i<=18;i++)slab(i*100,v,.32,51,2,.1,pearl)
  for(let s of [-1,1]){
   slab(0,v+40*s,.31,3820,.74,.11,sand,4)
   slab(0,v-129*s,.18,3800,36,.13,steel)
  }
 }
 solid(0,0,0,395,462,31,glass,45)
 for(let i=-5;i<=5;i++){
  const roof=(j,v)=>P(i*36+j*6,v,32+7*cos(j*PI/6))
  for(let j=-3;j<3;j++)quad(roof(j,-241),roof(j,241),roof(j+1,241),roof(j+1,-241),j===-3?steel:pearl)
 }
 text('HONG KONG',0,232,12,18,pearl)
 slab(-610,0,.25,860,54,19,pearl)
 for(let s of [-1,1]){
  beam([-1030,0,13],[-1370,s*287,13],28,pearl)
  for(let i=0;i<10;i++){
   let x=-256-79*i
   slab(x,46*s,6,7,49,5,glass)
   if(D>3700||i%4===2)continue
   const q=(u,v,h)=>P(x+u,(104+v)*s,h)
   oval(...q(0,0,6),3.6,3.6,35,pearl,9)
   for(let a of [-1,1]){
    quad(q(0,-8,6),q(32*a,13,6),q(32*a,17,6),q(0,4,6),steel)
    face(q(0,18,7),q(13*a,27,7),q(0,29,7),pearl)
   }
   face(q(0,17,8),q(0,32,6),q(0,33,17),i%2?jade:red)
  }
 }
}
function bridge({P,slab,beam,roof,local,D},len,h,r,deep){
 const n=Math.ceil(len/125)
 for(let i=0;i<n;i++){
  const u=len*((i+.5)/n-.5)
  slab(u,0,h-5,len/n,34,5,steel)
  if(abs(u)>r)slab(u,0,-5,6,18,h,steel)
  slab(u,0,h,len/n,31,.15,ink)
  roof(local,u,0,h+.15,len/n,34)
  for(const s of [-1,1])slab(u,16*s,h,len/n,1,1.3,pearl)
 }
 const top=deep?108:203
 for(const s of [-1,1]){
  const x=s*r
  for(let v of [-16,16]){
   beam([x,v*1.48,-3],[x,deep?0:v,top],8,pearl,0,5)
   if(deep)for(let i=-9;i<=9;i++)beam([x,0,top-4-abs(i)*2],[x+37*i,v,h],.47,pearl)
   else beam([x,v,top],[s*len/2,v,h+4],1.4,steel)
  }
  if(!deep)for(let y of [h-14,top-40,top-5])slab(x,0,y,10,44,7,pearl)
 }
 if(!deep)for(let v of [-16,16]){
  const a=t=>[t*r,v,h+11+(top-h-11)*t*t]
  for(let i=-28;i<28;i++){
   beam(a(i/28),a((i+1)/28),1.4,pearl)
   beam(a(i/28),[i*r/28,v,h],.46,pearl)
  }
 }
}
function twin({solid,slab,text},h,name){
 solid(0,0,-4,212,126,32,steel,51)
 for(let s of [-1,1]){
  const t=h*(s>0?1:.82)
  solid(51*s,0,28,62,64,t-28,glass,45)
  for(let i=-1;i<=1;i++)slab(51*s+26*i,0,28,3,65,t-26,steel)
 }
 slab(0,0,h*.72,57,18,9,pearl)
 text(name,0,63.1,10,8,gold)
}
function beach({ring,tree,beam}){
 ring(0,0,-3,261,68,3.51,sand,0,260,66,48)
 for(let i=0;i<5;i++){
  const u=-129+18*i,v=27+4*sin(i)
  beam([u,v,.4],[u,v,3.7],.09,ink)
  ring(u,v,3.55,4,4,1.4,i%2?sky:red,0,.21,.21,12)
 }
 for(let i=-8;i<=8;i++){
  tree(26*i,-49+16*sin(i),12)
  const x=i*24,z=23*cos(i*9)
  beam([x,z,0],[x,z,3],.12,steel)
  ring(x,z,2.51,3,3,1,i%2?red:sky,0,.25,.25,10)
 }
}
function rock({P}){
 for(let i=0;i<5;i++)oval(...P(i*19-43,0,0),26,29+22*sin(i*.91),22,0x938771,9)
}
