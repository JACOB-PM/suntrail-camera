import {spots as cameraViews} from './spots.js?v=26'
// Keep auto-placed roadside props out of the approach to the photographed entrance.
const approaches=cameraViews.filter(p=>p.mall&&p.id>=(shenzhen?46:55)).map(p=>[p.x,p.z,Math.sin(p.yaw),Math.cos(p.yaw)])
function inApproach(x,z){
 for(const [a,b,s,c] of approaches){
  const u=x-a,v=z-b
  if(Math.abs(u)>86||Math.abs(v)>86)continue
  const d=u*s+v*c
  if(d>-5&&d<80&&Math.abs(u*c-v*s)<6+d*.19)return true
 }
 return false
}
import {photoSites,replacement} from './landmarks.js?v=26'
import {shoppingStreet,streetWall} from './exteriors.js?v=26'
import {cityData,replaced,facadeInfo} from './urban.js?v=26'
import {railProfiles,transit} from './transit.js?v=26'
let city
import {shenzhenLandmarks,signatureSite,waterfront} from './shenzhen.js?v=26'
import {applyGrade,spanDetails} from './decks.js?v=26'
import {signData,getStores,shopIndex,shopFront} from './storefronts.js?v=26'
let grades,fronts,joins,crossing
import {shenzhen,hongkong,region,binary,decode,jsonBin,cellsAround,terrain,MX,MZ,offset,widthOf,projectLL,inside} from './earth.js?v=26'
import {clearWorld,finish,face,quad,rand,seedAt,visitScene,tint} from './engine.js?v=23'
import {bar,pole,box,bush,label,palm,oval} from './losangeles.js?v=23'
const {max,min,abs,hypot,floor,round,ceil,sin,cos,PI}=Math
const T=2*PI,choose=ls=>ls[floor(rand()*ls.length)]
let ground,land,high,available,loaded=new Map(),init,X,Z,local,stats
import {orangeRows,eastHeight} from './eastside.js?v=26'
const H=(x,z)=>region==='metro'&&x>MX?eastHeight(x,z,terrain(ground,MX,z)):terrain(ground,x,z)
const cover=(x,z)=>land[max(0,min(MZ/8-1,floor((z+MZ)/16)))*(MX/8)+max(0,min(MX/8-1,floor((x+MX)/16)))]
const dist=(x,z)=>hypot(x-X,z-Z)
let indexReady,harbour,reserved
export function warm(early){
 if(!init){
  indexReady=fetch(new URL(region+'/index.json',import.meta.url)).then(r=>r.json()).then(index=>new Set(index.cells))
  init=prepare(early).catch(e=>{init=null;throw e})
 }
 return init
}
async function prepare(early){
 const [d,l,t,index,levels,stores,bay,detail,,hkScene]=await Promise.all([early?.dem??binary('dem'),early?.land??binary('land'),early?.towers??jsonBin('towers'),indexReady,early?.grades??jsonBin('grades'),getStores(),shenzhen?fetch(new URL('sz/crossing.json',import.meta.url)).then(r=>r.json()):[],cityData(),signData(),hongkong?import('./hongkong.js?v=26'):null])
 harbour=hkScene?.drawHongKong
 crossing=bay.map(([b,pts,heights])=>{
  const p=pts.map(q=>q/4),xs=p.filter((_,i)=>i%2===0),zs=p.filter((_,i)=>i%2===1)
  return {k:0,b,p,l:min(...xs),r:max(...xs),d:min(...zs),t:max(...zs),levels:heights?.map(v=>v/100+.096)}
 })
 grades=levels;fronts=shopIndex(stores)
 let y=new Int16Array(d),W=MX/16+1
 for(let i=0;i<y.length;i++)if(i%W)y[i]+=y[i-1]
 if(region==='metro'){
 // Keep the lake basin planar. Roads and paths follow the same DEM.
 for(let z=-8896;z<=-8704;z+=32)for(let x=3680;x<=3968;x+=32){
  if(hypot((x-3821)/134,(z+8812)/118)<1.17)y[(z+MZ)/32*W+(x+MX)/32]=144
 }
 // Reduce interpolation across steep banks and across the ballpark bowl.
 for(let z=4416;z<5088;z+=32)for(let x=10880;x<11232;x+=32){
  if(x<10933||x>11180||z<4460||z>5056)continue
  const i=(z+MZ)/32*2049+(x+MX)/32
  y[i]=Math.min(y[i],461)
 }
 for(let z=4704;z<=4992;z+=32)for(let x=12768;x<=13088;x+=32){
  let d=hypot(x-12924,z-4848)
  if(d<137)y[(z+MZ)/32*2049+(x+MX)/32]=round(4*(156+max(0,d-91)*.32))
 }
 }
 if(shenzhen){
  // Lower the plaza 4 m inside a level rim. Both draw and collision
  // interpolate these same 32 m terrain triangles, including both ramps.
  for(let z=-9344;z<=-9184;z+=32)for(let x=-14080;x<=-13952;x+=32)
   y[(z+MZ)/32*W+(x+MX)/32]=abs(x+14016)<=32&&abs(z+9264)<=16?20:36
  for(let z=-14848;z<=-14688;z+=32)for(let x=-28192;x<=-28032;x+=32)
   if(hypot((x+28101)/91,(z+14775)/99)<1.06)y[(z+MZ)/32*W+(x+MX)/32]=16
 }
 ground={x:-MX,z:-MZ,w:W,h:MZ/16+1,y}
 if(hongkong){hkScene.gardenGrade(ground);reserved=hkScene.reserved}
 if(shenzhen){city=detail;railProfiles(city,H)}
 land=new Uint8Array(l);high=t;available=index
}
async function cell(id,bytes){
 if(!available.has(id))return []
 if(loaded.has(id))return loaded.get(id)
 let rows=decode(bytes,id)
 for(const [i,heights] of Object.entries(grades[id]||{}))applyGrade(rows[i],heights,H)
 // TBIT: walking links to the upper level can overlap the arrivals
 // roadway in the map. Keep the two surfaces distinct at this curb.
 if(region==='metro')for(const row of rows){
  if(!row.levels||row.l> -2560||row.r< -2650||row.t< -9660||row.d> -9420)continue
  for(let i=0;i<row.levels.length;i++){
   const x=row.p[i*2],z=row.p[i*2+1]
   const edge=min(x+2650,-2560-x,z+9660,-9420-z)
   if(edge<=0)continue
   const target=(row.b&32)?H(-2678,-9529)+7.35:H(x,z)+.096
   row.levels[i]+=(target-row.levels[i])*min(1,edge/23)
  }
 }
 loaded.set(id,rows)
 return rows
}
const stone=[0xf2e2ca,0xd2af94,0xead7c5,0xe1c6ad,0xede3d2,0xe1d9ce,0xcfb7a8,0xd8d0bc,0xcfb48f]
const glass=[0x4c7798,0x8db3c1,0x547993,0x6394a0,0x83959d,0x5392b2,0x497691,0xa1bac2]
const ink=0x283847,metal=0x686e71
const auto=[0x26689e,0x4e545b,0xf2ead9,0xfffaf0,0xd0cec6,0x302b38,0xc64b34,0x41464c,0xa4acb1,0x167675]
function landColor(x,z,y){
 if(region==='metro'&&x>42000&&x<43100&&z< -23740&&z> -25180)
  return tint(0x8eb658,.96+.061*sin(x*.034+z*.012))
 let k=region==='metro'&&x>MX?(z> -11740?8:0):cover(x,z)
 const slope=(H(x+28,z)-H(x-28,z))*.009+(H(x,z+28)-H(x,z-28))*.007
 if(y<.2||k===7)return 0xe5d9af
 return tint([0xb3aa93,0x477f89,0xf2dba2,0x83a55a,0x8d8883,0x97664b,0xab9e91,0xdeca94,shenzhen?0x54774c:hongkong?0x48774f:0x958f5b][k],min(1.26,max(.57,.99+slope+.039*sin(x*.004+z*.015))))
}
function landscape(){
 // Continuous nested terrain rings, sewn at their common edge.
 for(let level=0;level<5;level++){
  let step=32*(2**level),n=level===4?36:32,cut=level?16:0
  const vertices=[]
  for(let iz=-n;iz<=n;iz++){
   const row=[]
   for(let ix=-n;ix<=n;ix++){
    const x=X+ix*step,z=Z+iz*step
    let y=H(x,z)
    if(level<4){
     if(abs(iz)===n&&ix%2)y=.5*(H(x-step,z)+H(x+step,z))
     else if(abs(ix)===n&&iz%2)y=.5*(H(x,z-step)+H(x,z+step))
    }
    row.push([x,y,z])
   }
   vertices.push(row)
  }
  for(let j=-n;j<n;j++)for(let i=-n;i<n;i++){
   if(j>=-cut&&j<cut&&i>=-cut&&i<cut)continue
   const a=vertices[j+n][i+n],b=vertices[j+n][i+n+1],c=vertices[j+n+1][i+n],d=vertices[j+n+1][i+n+1]
   if(max(a[1],b[1],c[1],d[1])<0)continue
   const col=landColor((a[0]+d[0])*.5,(a[2]+d[2])*.5,(a[1]+b[1]+c[1]+d[1])/4)
   face(a,b,c,col,level?0:1);face(b,c,d,col,level?0:1)
  }
 }
}
function fill(p,col,k=0){
 if(p.length<3)return
 if(p.length>185){for(let i=2;i<p.length;i++)face(p[0],p[i-1],p[i],col,k);return}
 let v=p.slice(),area=0
 for(let i=0,j=v.length-1;i<v.length;j=i++)area+=v[j][0]*v[i][2]-v[i][0]*v[j][2]
 if(area<0)v.reverse()
 const cross=(a,b,c)=>(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])
 while(v.length>3){
  let hit=false
  for(let j=0;j<v.length;j++){
   const a=v[(j+v.length-1)%v.length],b=v[j],c=v[(j+1)%v.length]
   if(cross(a,b,c)<0||v.some(q=>q!==a&&q!==b&&q!==c&&cross(a,b,q)>0&&cross(b,c,q)>0&&cross(c,a,q)>0))continue
   face(a,b,c,col,k);v.splice(j,1);hit=true;break
  }
  if(!hit)v.pop()
 }
 face(v[0],v[1],v[2],col,k)
}
const observatory=projectLL(34.11842,-118.3004)
function building(row,D,remote=false){
 if(hongkong&&reserved(row.x,row.z))return
 const edit=hongkong?0:replacement(row.x,row.z)
 if(edit<0)return
 const {x,z,p,m,b,l,r,d,t}=row
 if(p.length<6||!hongkong&&(shenzhen?replaced(p)||signatureSite(x,z):hypot(x-observatory.x,z-observatory.z)<43))return
 const w=r-l,u=t-d,small=w*u<74||shenzhen&&min(w,u)<5.7
 seedAt((x*8|0)*13397+(z*8|0))
 const floors=shenzhen&&!small&&![3,6,8,9].includes(b)?(b===5?16:b===7?11:b===4?5:w*u<180?3:5)+floor(rand()*(b===7||b===5?12:4)):b===6?1:b===7?3+floor(rand()*3):b===5?5+floor(rand()*6):b===8?3:b===2?2:b===4?2:b===3?3:small?1:rand()<.62?1:2
 const info=shenzhen&&facadeInfo(p),cat=info?.cat||({1:3,2:1,3:4,4:5,5:2,7:3})[b]||0
 const h=max(2.4,edit||m*.1||floors*3.28+.75)
 if(shenzhen&&remote&&D>3550&&p.length>10){
  const a=H(x,z)
  box(x,a-1,z,w*.85,h+1,u*.85,choose(glass),25)
  stats.buildings++
  return
 }
 if(!remote&&(D>1570&&h<26||D>990&&h<5||D>760&&small&&h<12))return
 let base=H(x,z),top=base+h,low=base
 let verts=[]
 const shops=D<245&&fronts.get(p[0]*4*400000+p[1]*4)
 const detailed=D<255
 let facade=choose(h>28?glass:stone),roof=choose([0xa19d96,0xcdc2ab,0xb9aea0,0xded5bf,0x949091])
 let kind=small&&h<4?0:h>25?(rand()<.6?5:7):b===3||b===6?0:6
 const style=abs(Math.round(x+z*7))%5
 if(shenzhen&&kind){
  kind=cat===3||!cat&&h<38?6:cat===1||cat===4||cat===5?7:5
  facade=info?.color||(kind===6?[0xb9ada0,0xd1c4ae,0xe4ddcf,0xccb6a8,0xeee7d5]:kind===7?[0xb9bfc1,0x97a7ac,0x9eadb3,0xc5c8c6,0xb8b2a5]:[0x669bb1,0x7494ac,0x507b90,0x5e788b,0x6b9fa2])[style]
 }
 for(let i=0;i<p.length;i+=2){
  const y=H(p[i],p[i+1]);low=min(low,y);top=max(top,y+h*.79)
  verts.push([p[i],0,p[i+1]])
 }
 for(let v of verts)v[1]=top
 if(D<610)local.push({...row,roof:top})
 for(let i=0,j=verts.length-1;i<verts.length;j=i++){
  const a=verts[i],end=verts[j],dx=end[0]-a[0],dz=end[2]-a[2],len=hypot(dx,dz)||1
  let br=.84+.22*((dx*(a[2]-z)-dz*(a[0]-x)>0?-1:1)*(dz*.88+dx*.5)/len)
  const k=kind?kind+(shenzhen||hongkong?20:0)+(abs(dx)>abs(dz)?20:10):0
  quad([a[0],low-.7,a[2]],[end[0],low-.7,end[2]],end,a,tint(facade,br),k)
  const occupied=shops&&shops.some(q=>q[10]===2*i)
  if(shenzhen&&!remote&&D<330&&len>6&&!small&&h>5){
   let u=(a[0]+end[0])*.5,v=(a[2]+end[2])*.5
   streetWall(a,end,len,x,z,H(u,v),top,cat,info?.name,dist(u,v),occupied,style)
  }
  if(occupied){
   for(const item of shops)if(item[10]===2*i){
    const distance=dist(item[2]/4,item[3]/4)
    if(distance<=235){shopFront(item,H,max(0,distance-75));stats.shops++}
   }
   continue
  }
  if(!detailed||len<5.5||small)continue
  const sign=(a[0]-x)*dz-(a[2]-z)*dx<0?-1:1
  const P=(u,y,e=.065)=>[a[0]+dx*u+sign*e*dz/len,y,a[2]+dz*u-sign*e*dx/len]
  let yy=H((a[0]+end[0])/2,(a[2]+end[2])/2)
  if(h>5.4&&len>8){
   quad(P(.025,yy-.8),P(.975,yy-.8),P(.975,yy+3.32),P(.025,yy+3.32),tint(0x30526b,br),5+(abs(dx)>abs(dz)?20:10))
   quad(P(0,yy+3.28,.08),P(1,yy+3.28,.08),P(1,yy+3.64,.08),P(0,yy+3.64,.08),tint(facade,br))
   for(let j=0;j<len;j+=5.3){
    const f=j/len
    quad(P(f,yy-.7,.12),P(f+.33/len,yy-.7,.12),P(f+.33/len,yy+3.37,.12),P(f,yy+3.37,.12),facade)
   }
   if(h<22&&rand()<.37){
    const cloth=choose([0xc6412d,0x27947a,0xc68b50,0x284e56])
    quad(P(.05,yy+3),P(.95,yy+3),P(.95,yy+2.48,1),P(.05,yy+2.48,1),cloth)
    quad(P(.05,yy+2.48,1),P(.95,yy+2.48,1),P(.95,yy+2.2,1),P(.05,yy+2.2,1),tint(cloth,.74))
   }
  }else if(h<5.5)quad(P(.42,yy-.1),P(.58,yy-.1),P(.58,yy+2.41),P(.42,yy+2.41),0x604335)
  if(h>12&&(!shenzhen||cat===0))for(let j=0;j<len;j+=max(4.4,len/16)){
   let f=j/len
   quad(P(f,yy-.4,.15),P(f+.31/len,yy-.4,.15),P(f+.31/len,top,.15),P(f,top,.15),tint(facade,1.33))
  }
 }
 if(h<6&&!small&&verts.length===4&&b!==3&&b!==6&&w*u<650){
  let color=choose([0x984f36,0xbc6242,0x7e7064,0x696e77,0x99543b])
  for(let j=0;j<4;j++)face(verts[j],verts[(j+1)%4],[x,top+1.7,z],tint(color,.76+.15*j))
 }else fill(verts,roof)
 if((!shenzhen||D<2050)&&(detailed||h>24)&&w>7&&u>7&&inside(x,z,p)){
  const q=min(w,u,40)
  box(x,top,z,q*.36,q*.09,q*.29,0x969a99)
  if(shenzhen&&D<192&&q>10){
   for(let i=-1;i<=1;i++){
    box(x+i*q*.118,top,z+q*.19,q*.091,1.13,q*.06,0xd3d3c8)
    pole(x+i*q*.118,top+1.12,z+q*.19,q*.028,.09,0x495860,8)
   }
  }
  if(h>46){
   box(x,top+q*.09,z,q*.23,q*.027,q*.17,0x5d6874)
   if(rand()<.48)pole(x,top,z,.19,9,metal,5,.1)
  }
 }
 stats.buildings++
}
function vehicle(x,y,z,ux,uz,color){
 const p=(w,v,h)=>[x+uz*w+ux*v,y+h,z-ux*w+uz*v]
 let ring=(w,v,h)=>[p(w,v,h),p(w,-v,h),p(-w,-v,h),p(-w,v,h)]
 let a=ring(.96,2.21,.2),b=ring(.96,2.21,.91),c=ring(.85,1.43,.91),d=ring(.76,.98,1.51)
 for(let j=0;j<4;j++){
  let n=(j+1)%4
  quad(a[j],a[n],b[n],b[j],tint(color,j%2?.94:.73))
  quad(c[j],c[n],d[n],d[j],0x223746)
 }
 quad(...b,color);quad(...d,tint(color,1.13))
 for(let j of [-1,1])for(let k of [-1,1]){
  const a=2.225*k
  quad(p(.46*j,a,.59),p(.86*j,a,.59),p(.86*j,a,.79),p(.46*j,a,.79),k>0?0xfff0c2:0xe04320,4)
  if(dist(x,z)<145)bar(p(j*.84,k*1.43,.37),p(j*.997,k*1.43,.37),.363,0x212534,7)
 }
}
function road(row,D){
 const {p,k,b,m}=row
 // Airside footway stubs in the map represent jet bridges. The custom
 // concourses supply their own, aligned to the parked aircraft.
 if(region==='metro'&&k===7&&b===96&&row.x> -3380&&row.x< -1520&&row.z> -10080&&row.z< -8960){
  const z=row.z-.118*(row.x+2200)
  if(z> -9320||z< -9708||row.x< -2750)return
 }
 if(!row.levels&&(k===7&&D>610||k===6&&D>710||k===9&&D>1250))return
 if(D<610)local.push(row)
 const w=widthOf(k,b),half=w/2,layer=offset(k,b)
 const deck=row.levels
 if(deck){spanDetails(row,H,D,joins);stats.decks++}
 const base=k===9?0x9b8c7b:k===12?0xb68458:k===13?0x46839b:k===7?0xbbad98:k>9?0x6e7273:k===6?0x85827c:k===0?0x656872:0x626468
 for(let q=2;q<p.length;q+=2){
  const x=p[q-2],z=p[q-1],dx=p[q]-x,dz=p[q+1]-z,L=hypot(dx,dz)
  if(!L)continue
  const ux=dx/L,uz=dz/L
  const mid=dist(x+dx*.5,z+dz*.5),fine=mid<300
  const curb=!deck&&layer===0&&k>=1&&k<=5&&mid<640,lanes=(b&15)||round(w/3.65)
  const n=deck?1:ceil(L/(fine?7:mid<500?14:36))
  function point(s,off,h=0){
   const u=x+s*ux+off*uz,v=z+s*uz-off*ux
   if(deck){
    const i=q/2,frac=max(0,min(1,s/L))
    const g=max(.1,H(x+s*ux,z+s*uz))+.096
    const elevation=deck[i-1]*(1-frac)+deck[i]*frac
    const plane=1-min(1,max(0,elevation-g)*.8)
    const floor=max(.1,H(u,v))+.096
    return [u,elevation+h+(floor-g)*plane,v]
   }
   return [u,(k===12?max(4,H(u,v)+.3):max(.1,H(u,v))+layer)+h+.096+(mid>380?.16:0),v]
  }
  function ribbon(s,t,a,b,h,col,m=0){quad(point(s,a,h),point(s,b,h),point(t,b,h),point(t,a,h),col,m)}
  for(let j=0;j<n;j++){
   const a=L*j/n-(deck?.035:.24),f=L*(j+1)/n+(deck?.035:.24)
   if(curb)ribbon(a-.13,f+.13,-half-2.16,half+2.16,-.048,0xcac2b6)
   ribbon(a,f,-half,half,0,base,k===13?8:1)
   if(!fine&&mid>520)continue
   if(k<=4||k===8||k===10){
    if(!(b&16)&&k<8){
     ribbon(a,f,-.19,-.052,.035,0xe9b347)
     ribbon(a,f,.052,.19,.035,0xe9b347)
    }
    for(let side of [-1,1])ribbon(a,f,(half-.42)*side,(half-.28)*side,.032,0xede8d2)
    if(fine&&k<5&&lanes>1)for(let j=1;j<lanes;j++){
     const at=-half+j*w/lanes
     if(abs(at)>.6||b&16)ribbon(a,a+(f-a)*.48,at,at+.125,.04,0xedece3)
    }
   }else if(k===9)for(let s of [-1,1])ribbon(a,f,.71*s,.79*s,.041,0x443f41)
  }
  if(!fine||k>=6||layer>0||deck)continue
  seedAt((x*4|0)*6833+(z*4|0))
  if(q===2&&L>18&&k>0&&k<=4&&m)for(let j=-half+.5;j<half;j+=1.07)ribbon(2,4.63,j,j+.52,.05,0xeeeae1)
  for(let s of [-1,1])for(let i=7+rand()*6;i<L-3;i+=12+rand()*10){
   const [u,y,v]=point(i,(half+1.43)*s)
   if(inApproach(u,v))continue
   // Keep the curb in front of a featured composition clear of random trees.
   if(region==='metro'&&hypot((u-3821)/134,(v+8812)/126)<1.12)continue
   if(region==='metro'&&(hypot(u-12914.5,v-2216)<10||hypot(u-5059,v-7927)<8||hypot(u-12200,v-2316)<8))continue
   if(k!==0&&rand()<.84){
    if(rand()<.18){
     pole(u,y-.3,v,.112,8.24,metal,6,.074)
     const end=point(i,(half-1.21)*s,8.27)
     bar([u,y+7.7,v],end,.082,metal,4)
     box(end[0],end[1],end[2],.83,.19,.43,0xffe5b7,4)
    }else if(shenzhen?rand()<.12:k<5||rand()<.44)palm(u,v,10+rand()*9,y-.18,false)
    else{pole(u,y-.4,v,.18,3.8,0x81614d,5);bush(u,y+2.5,v,2.41,0x548147)
     if(shenzhen&&mid<154){
      bush(u+1.3,y+3.11,v-.6,1.47,0x3d6a3e)
      bush(u-1.2,y+3.58,v+.7,1.65,0x699347)
      bush(u+.27,y+4.36,v,1.76,0x57843e)
     }
    }
   }
   if(k!==0&&rand()<.5)vehicle(...point(i+2.2,(half-1.46)*s,.081),ux*s,uz*s,choose(auto))
  }
  if(k>=2&&k<6&&L>26&&rand()<.39){
   const [u,y,v]=point(4,half+1.2)
   pole(u,y-.3,v,.137,5.82,metal)
   const top=point(4,-half*.21,5.24)
   bar([u,y+5.2,v],top,.118,metal,5)
   box(top[0],top[1]-1.2,top[2],.44,1.24,.46,ink)
   for(let j=0;j<3;j++)oval(top[0]-ux*.239,top[1]-.24-.36*j,top[2]-uz*.239,.142,.142,.142,j===0?0xfc3930:0x55625d,4)
  }
 }
 stats.roads++
}
function field(row,D){
 const {k,p,x,z,l,d,t,r}=row
 if(region==='metro'&&k===19&&hypot((x-3821)/138,(z+8812)/121)<1.08)return
 if(k===20&&D>460||p.length>600||r-l>650||t-d>650)return
 if(region==='metro'&&!row.lake&&k===19&&l<11010&&r>11020&&d<4800&&t>4800)return
 if(k===17||k===21||row.lake)local.push(row)
 if(k===21&&D<550){
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   const u=p[j],v=p[j+1],dx=p[i]-u,dz=p[i+1]-v
   const L=hypot(dx,dz)
   quad([u,4.1,v],[u+dx,4.1,v+dz],[u+dx,3.43,v+dz],[u,3.43,v],0x6c503f)
   for(let q=0;q<L;q+=6){
    const a=u+dx*q/L,b=v+dz*q/L
    pole(a,-.9,b,.31,5.15,0x563a2e,5)
    if(L>3)pole(a,4.1,b,.085,1,0xddd7bb,4)
   }
   if(L>3)bar([u,5.1,v],[u+dx,5.1,v+dz],.088,0xece8d4,4)
  }
 }
 const arr=[]
 for(let j=0;j<p.length;j+=2){
  const u=p[j],v=p[j+1]
  arr.push([u,row.lake===1?115.68:row.lake===2?115.97:k===21?4.08:H(u,v)+(k===17?.125:.041),v])
 }
 fill(arr,[0,0x367f95,0xf6dda4,0x84a366,0x8d8982,0xc7a16e][k-16],k===17?8:1)
 if(k===19&&D<340){
  seedAt(x*31+z)
  for(let j=0;j<min(40,(r-l)*(t-d)/195);j++){
   const u=l+rand()*(r-l),v=d+rand()*(t-d)
   if(!inApproach(u,v)&&inside(u,v,p)){let y=H(u,v);pole(u,y-.23,v,.21,4,0x81634e,5);bush(u,y+2.48,v,2.25,0x507747)}
  }
 }
}
function ballpark(){
 const x=12924,z=4848,y=156.4
 if(dist(x,z)>3800)return
 const B=(s,t,h)=>[x+.72*s+.694*t,y+h,z-.694*s+.72*t]
 const P=(a,r,h)=>B(r*sin(a),r*cos(a),h)
 const seats=[0xf7c657,0xdf9568,0x7ab4bc,0x517f9f]
 for(let j=0;j<96;j++){
  let a=j*T/96,b=(j+1)*T/96
  const band=(r,s,h,g,col)=>quad(P(a,r,h),P(b,r,h),P(b,s,g),P(a,s,g),col)
  face(B(0,0,0),P(a,72,0),P(b,72,0),0x4c995a)
  band(71,76,.08,.08,0xb87843)
  band(76,76,.1,3.1,0x194570)
  const out=cos(a)>.52
  for(let i=0;i<(out?2:4);i++){
   let r=76+11*i,h=3+i*7.7
   band(r,r+11,h,h+6.7,j%6?tint(seats[i],.86+.12*(j%2)):0xece1c8)
   band(r+11,r+11,h+6.7,h+7.7,0xf1eade)
  }
  const r=out?98:120,h=out?18:34
  band(r,r,-5,h,0xb4ae9d)
  band(r-14,r+3,h+2,h+4,0xe6e4dc)
  if(j%8===0){
   let p=P(a,r-1,h+17)
   bar(P(a,r-1,0),p,.48,metal,6)
   box(p[0],p[1],p[2],9,2.8,1,0xfff2ce,4)
  }
 }
 const diamond=(x,t,r,h,col)=>quad(B(x-r,t,h),B(x,t-r,h),B(x+r,t,h),B(x,t+r,h),col)
 diamond(0,-30,25,.14,0xc78650);diamond(0,-30,15,.19,0x64a665)
 for(let s of [-1,1])bar(B(0,-49,.28),B(70*s,21,.28),.22,0xfefbf1,4)
 for(let a=0;a<4;a++)diamond(19*sin(a*T/4),-30+19*cos(a*T/4),.95,.24,0xfdfbf4)
 for(let j=-4;j<=4;j++){
  let d=7*j
  quad(B(-48,d,.02),B(48,d,.02),B(48,d+3.4,.02),B(-48,d+3.4,.02),0x539f5c)
 }
 if(dist(x,z)<600)for(let i=0;i<24;i++){
  const a=i*T/24,b=(i+1)*T/24,r=cos(a)>.52?100:122
  const pts=[P(a,76,0),P(b,76,0),P(b,r,0),P(a,r,0)]
  local.push({x,z,l:x-123,r:x+123,d:z-123,t:z+123,k:16,p:pts.flatMap(([x,y,z])=>[x,z]),roof:y+(r===100?22:38)})
 }
}
function landmarks(){
 ballpark()
 if(dist(11020,4770)<2400){
  const o=[11015,115.7,4760]
  pole(o[0],o[1],o[2],1.1,19,0xd9eff3,8,.23)
  for(let i=0;i<16;i++){
   const a=T*i/16,u=sin(a),v=cos(a)
   let prev=o
   for(let j=1;j<=9;j++){
    const t=j/9,r=(i%2?12:9)*t
    const next=[o[0]+r*u,o[1]+(i%2?23:41)*t*(1-t),o[2]+r*v]
    bar(prev,next,.209,0xd2eff8,4);prev=next
   }
  }
  for(let i=0;i<5;i++)pole(o[0],o[1]+.01,o[2],16-i*2,.008*i,0x72b8c2,28)
 }
 const sign=projectLL(34.13411,-118.32155)
 if(dist(sign.x,sign.z)<8500){
  for(let i=0;i<9;i++){
   const x=sign.x+(i-4)*17,z=sign.z+(i-4)*1.84+sin(i*1.4)*1.5
   let y=H(x,z)+1.05
   label('HOLLYWOOD'[i],x,y,z,13.72,0xfffbe5,.109,0,.161,.937)
   for(let s of [-1,1]){
    const u=x+s*5.3,v=z+1.05
    bar([u,y+12.7,v],[u,H(u,v)-.2,v],.15,metal,4)
    bar([u,y+11,v],[u,H(u,v+4),v+4],.115,metal,4)
   }
  }
  for(let i of [-31,21,46]){
   let x=sign.x+i,z=sign.z+86,h=H(x,z)
   pole(x,h,z,.72,43,metal,5,.19)
   for(let j of [16,27,32])pole(x,h+j,z,2.64,1.39,0xa1958d,7)
  }
 }
 let g=observatory
 if(dist(g.x,g.z)<7400){
  const {x,z}=g,y=H(x,z)+2
  const white=0xf2e6d2
  box(x,y-5,z,87,13,22,white)
  local.push({x,z,l:x-44,r:x+44,d:z-16,t:z+13,k:16,b:0,m:0,p:[x-44,z-16,x+44,z-16,x+44,z+13,x-44,z+13],roof:y+24})
  for(let j of [-1,0,1]){
   const u=x+j*36,v=z-4*abs(j),r=j===0?12.3:7.65
   pole(u,y+6,v,r,4.6,white,28)
   for(let i=0;i<10;i++)pole(u,y+10.6+r*sin(i*.15),v,r*cos(i*.15),r*(sin((i+1)*.15)-sin(i*.15)),0x476a6b,28,r*cos((i+1)*.15))
   pole(u,y+10.6+r,v,.23,1.7,metal,5)
  }
  if(dist(x,z)<2100){
   for(let s of [-1,1]){
    for(let j=0;j<12;j++){
     const u=x+s*(14+j*2.5)
     box(u,y+1,z+11.18,1.7,4.9,.51,0x395667)
     box(u,y+6.4,z+11.52,2.49,.37,.75,0xbd9565)
    }
    for(let j=0;j<12;j++){
     const u=x+s*36,t=j*T/12
     for(let i=0;i<9;i++){
      const p=k=>[u+7.78*cos(k*.17)*sin(t),y+10.62+7.78*sin(k*.17),z-4+7.78*cos(k*.17)*cos(t)]
      bar(p(i),p(i+1),.096,0x83a99c,4)
     }
    }
   }
   label('GRIFFITH',x,y+6.28,z+11.76,1.34,0xbf934c,PI,0)
  }
  for(let j=-5;j<=5;j++)box(x+j*3.6,y,z+11.4,1,9,1,white)
  box(x,y+8.31,z+11.62,40,1.19,1.87,white)
 }
 const wheel={x:-10885.2,z:-2406.2}
 if(dist(wheel.x,wheel.z)<4800){
  const {x,z}=wheel,y=23
  const P=(a,r=16.4,off=0)=>[x+.776*r*cos(a)+.63*off,y+r*sin(a),z+.63*r*cos(a)-.776*off]
  for(let i=0;i<48;i++){
   const a=i*T/48,b=(i+1)*T/48
   for(let d of [-1.28,1.28]){
    bar(P(a,16,d),P(b,16,d),.286,0xfff5da,5,.286,4)
    if(i%2===0)bar([x,y,z],P(a,16,d),.117,0xf2ede5,4)
   }
   if(!(i%2)){
    let [u,h,v]=P(a)
    if(dist(x,z)<1350){
     box(u,h-.11,v,2.31,.73,2.31,0x2b4f68)
     for(let s of [-1,1])box(u+s*.91,h-.38,v,.096,1.2,2.42,0xeac484)
     bar(P(a,14.8),P(b,14.8),.129,i%4?0xf96957:0x74dcff,4,.129,4)
    }
    box(u,h-1.41,v,2.32,1.41,2.32,i%4?0xe74f36:0x2c94b8)
    box(u,h+.64,v,2.65,.33,2.65,0xffc13b,4)
   }
  }
  for(let a of [-1,1])for(let b of [-1,1])bar([x+6*a+3*b,3.9,z+5*a-4*b],[x,y,z],.52,0xfff6df,6)
 }
}
export async function build(x,z){
 const ready=warm()
 X=round(x/128)*128;Z=round(z/128)*128
 const ids=cellsAround(X,Z,2230)
 for(const id of loaded.keys())if(!ids.includes(id))loaded.delete(id)
 // Fetch the local blocks as soon as their index is known. Grading still
 // waits for terrain and road profiles, so collision and rendering agree.
 const [,blocks]=await Promise.all([ready,indexReady.then(set=>Promise.all(ids.map(id=>
  set.has(id)&&!loaded.has(id)?binary(id):null)))])
 const groups=await Promise.all(ids.map((id,i)=>cell(id,blocks[i])))
 if(region==='metro'&&X>MX-2050)groups.push(orangeRows(X,Z,2030))
 const resort=region==='metro'&&dist(42500,-24400)<2600?await import('./anaheim.js?v=26'):null
 let anchor={x:X,z:Z,y:H(X,Z)}
 local=[];joins=new Map();stats={buildings:0,roads:0,shops:0,decks:0}
 clearWorld(anchor)
 landscape()
 for(let rows of groups)for(let row of rows){
  let {k,l,r,d,t}=row
  const D=hypot(max(0,X-r,l-X),max(0,Z-t,d-Z))
  if(D>1940)continue
  if(hongkong&&reserved(row.x,row.z)&&k<=16)continue
  if(shenzhen&&k===9)continue
  if(k===16)building(row,D)
  else if(k>=17)field(row,D)
  else road(row,D)
 }
 for(const [h,q] of high){
  if(shenzhen&&h<145&&hypot(q[0][0]*.25-X,q[0][1]*.25-Z)>5200)continue
  const p=q.flat().map(v=>v*.25)
  let l=Infinity,r=-l,d=l,t=-l
  for(let j=0;j<p.length;j+=2){l=min(l,p[j]);r=max(r,p[j]);d=min(d,p[j+1]);t=max(t,p[j+1])}
  const D=hypot(max(0,X-r,l-X),max(0,Z-t,d-Z))
  if(D<=1940||D>14000)continue
  building({x:(l+r)*.5,z:(d+t)*.5,p,m:h*10,b:5,l,r,d,t},D,true)
 }
 // Keep the entire crossing visible beyond the detailed road mesh.
 for(let r of crossing){
  const D=hypot(max(0,X-r.r,r.l-X),max(0,Z-r.t,r.d-Z))
  if(D>1940&&D<12100)road(r,D)
 }
 if(shenzhen){shoppingStreet(H,dist);transit(city,H,dist,local,X,Z,stats);shenzhenLandmarks(H,dist,local);waterfront(H,dist,local)}
 else if(hongkong)harbour(H,dist,local)
 else {landmarks();resort?.drawAnaheim(H,dist,local)}
 photoSites(H,dist,local)
 const tris=finish(),mesh=[]
 visitScene(b=>mesh.push(b))
 const w=45,dem={x:X-704,z:Z-704,w,h:w,y:new Int16Array(w*w)}
 for(let j=0;j<w;j++)for(let i=0;i<w;i++)dem.y[j*w+i]=round(H(dem.x+i*32,dem.z+j*32)*4)
 return {anchor,dem,mesh,local,tris,stats}
}
