// Local metres, x east, z north, y up. Scenic routes are authored for the
// game's relief and sight lines. They do not represent survey alignments.
const {sin,cos,PI,hypot,atan2,min,max}=Math
export const park=[-8930,-5165],summit=[4639,-13125]
export const routes=[
 {name:'海洋公园缆车',stops:[30,29],secs:42,points:[[4433,-13852,51],[4475,-13705,87],[4545,-13452,124],[4616,-13206,152],[4639,-13125,139]]},
 {name:'昂坪缆车',stops:[32,31],secs:96,points:[[-19723,-7719,39],[-20216,-7629,72],[-21040,-7480,80],[-21770,-8280,136],[-22500,-9080,191],[-22941,-10109,330],[-23284,-10909,490],[-23480,-11366,456]]},
 {name:'维港夜航',stops:[34,33],secs:62,sea:true,points:[[3970,-7890,4],[4340,-7950,4],[4830,-7880,4],[5260,-7800,4]]}
]
for(const r of routes){
 r.segs=[];r.length=0
 for(let i=1;i<r.points.length;i++){
  const [x,z,y]=r.points[i-1],[a,b,h]=r.points[i],l=hypot(a-x,b-z)
  r.segs.push({x,z,y,ux:(a-x)/l,uz:(b-z)/l,dy:h-y,l,start:r.length,sag:r.sea?0:min(l*.028,21)})
  r.length+=l
 }
}
export function path(r,dist,lane=0){
 const d=max(0,min(r.length,dist)),s=r.segs.find(k=>k.start+k.l>=d)||r.segs.at(-1)
 const t=(d-s.start)/s.l,{ux,uz}=s
 return {x:s.x+ux*t*s.l+uz*lane,z:s.z+uz*t*s.l-ux*lane,y:s.y+s.dy*t-4*s.sag*t*(1-t),ux,uz,yaw:atan2(ux,uz)}
}
export function rideView(id,fraction,back=false){
 const r=routes[id],p=path(r,(back?1-fraction:fraction)*r.length,r.sea?0:back?-2.65:2.65)
 return {x:p.x,z:p.z,y:p.y+(r.sea?1.65:-2.2),yaw:r.sea?PI:p.yaw+(back?PI:0),pitch:r.sea?.135:-.18}
}
export function coaster(t){
 const a=t*2*PI,x=summit[0]+86+52*cos(a),z=summit[1]+8+46*sin(a)
 const y=126+21+14*sin(2*a-.4)+6*sin(3*a)
 const dx=-52*sin(a),dz=46*cos(a),l=hypot(dx,dz)
 return {x,y,z,ux:dx/l,uz:dz/l,grade:(28*cos(2*a-.4)+18*cos(3*a))/l}
}
export const excursions=[
 ['大屿山 · 星潮城堡','Tideglass Castle',-8930,-5270,0,18,0,25,2,'迪士尼 迪士尼乐园 香港迪士尼 Disneyland Disney 竹篙湾 奇幻乐园 烟花'],
 ['乐园 · 花车巡游','Lantern Parade',-8942,-5240,67,6,0,25,1,'迪士尼 Disneyland Disney 乐园 大街 巡游'],
 ['乐园 · 云端花园','Garden from Above',-9034,-5332,32,-34,144,27,0,'迪士尼 Disneyland Disney 乐园 城堡 航拍'],
 ['海洋公园 · 山巅飞车','Ocean Park · Summit',4649,-13156,66,15,0,20,1,'海洋公園 香港海洋公园 过山车 海洋缆车 高峰乐园'],
 ['海洋公园 · 海湾站','Ocean Park · Cove',4434,-13891,0,11,0,24,0,'海洋公園 海洋缆车 Ocean Park'],
 ['昂坪 · 山门缆站','Ngong Ping · Village',-23516,-11391,54,10,0,24,1,'昂坪360 昂坪缆车 大屿山 昂坪市集'],
 ['东涌 · 跨海缆站','Tung Chung · Cable Car',-19684,-7733,289,8,0,24,0,'東涌 昂坪360 昂坪缆车 大屿山 Ngong Ping'],
 ['维港 · 烟花长廊','Harbour · Fireworks',4440,-7433,190,12,0,28,2,'维多利亚港 尖沙咀 维港灯光秀 烟花 夜游 幻彩'],
 ['维港 · 观光船','Harbour · Night Cruise',3970,-7890,173,14,0,24,2,'维港夜航 渡轮 游船 维多利亚港 夜游 烟花']
]
