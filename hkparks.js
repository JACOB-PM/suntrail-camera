// Original lantern garden, tide clock, cliff railway and ropeways.
// All dimensions in metres. The same splines drive rails and moving cars.
import {routes,path,coaster,park,summit} from './hktrips.js?v=25'
import {studio} from './architecture.js?v=26'
import {face,quad,tint} from './engine.js?v=23'
import {bar,bush,oval} from './losangeles.js?v=23'
const {cos,sin,PI,abs,max,min,hypot,floor}=Math,T=2*PI
const gold=0xffc46a,pearl=0xffe8c0,jade=0x168e85,teal=0x14667a,blue=0x24336a,wine=0xbf4563,light=0xffdf92,navy=0x182a48
// Graded lawns and level boarding platforms, feathered into the existing DEM.
const pads=[[-8930,-5210,128,148,8],[4639,-13125,50,66,126],[4433,-13852,50,58,38],[-23480,-11366,62,62,443],[-19723,-7719,58,58,26]]
export function gardenGrade({x:x0,z:z0,w,y}){
 for(const [x,z,a,b,h] of pads)for(let j=floor((z-z0-b-110)/32);j<=(z-z0+b+110)/32;j++)
 for(let i=floor((x-x0-a-110)/32);i<=(x-x0+a+110)/32;i++){
  const n=j*w+i,d=max(0,abs(i*32+x0-x)-a-24,abs(j*32+z0-z)-b-24)
  if(d<82)y[n]=Math.round(y[n]+(h*4-y[n])*(1-d/82))
 }
}
export const reserved=(x,z)=>abs(x+19853)<108&&abs(z+7695)<55||pads.some(([u,v,a,b])=>abs(x-u)<a&&abs(z-v)<b)
export function drawParks(H,dist,local){
 function place(x,z,y,angle,range,draw){
  const d=dist(x,z)
  if(d<range)studio([x,z,0,angle,draw],()=>y,d,local)
 }
 place(...park,8,0,3600,palace)
 place(...summit,126,0,3100,f=>headland(f,H))
 place(3970,-7890,0,0,1900,pontoon)
 for(const [i,r] of routes.entries())if(!r.sea){
  if(!r.points.some(([x,z])=>dist(x,z)<3700))continue
  cables(r,H,dist)
  for(const end of [0,1]){
   const p=path(r,end*r.length)
   place(p.x,p.z,p.y-13,-p.yaw,2400,f=>station(f,i,end))
  }
 }
}
function lamp({beam,ring},u,v,h=5){
 beam([u,v,0],[u,v,h],.108,navy)
 ring(u,v,0,.29,.29,.52,teal)
 ring(u,v,h-.14,.34,.34,.18,gold,4)
 ring(u,v,h,.32,.32,.72,light,4,.39,.39,6)
 ring(u,v,h+.72,.52,.52,.4,blue,0,.04,.04,6)
}
function star({P},u,v,h,r,col=gold){
 for(let j=0;j<16;j++){
  const q=i=>P(u+sin(T*i/16)*r*(i%2?.33:1),v,h+cos(T*i/16)*r*(i%2?.33:1))
  face(P(u,v+.08,h),q(j),q(j+1),j%2?col:light,4)
 }
}
function palace(f){
 const {slab,solid,beam,ring,near,P,hit,text,roof,local,close,D}=f
 const n=near?16:9
 if(near)garden(f)
 function beacon(u,v,b,r,h,c){
  const cap=b+h*.61
  const shell=ring(u,v,b,r,r,h*.61,c,0,.82*r,.82*r,n)
  if(b<.2)hit(shell,cap)
  ring(u,v,cap,r,r,h*.075,pearl,0,1.045*r,1.045*r,n)
  ring(u,v,cap+h*.075,1.09*r,1.09*r,h*.19,teal,0,.48*r,.48*r,n)
  ring(u,v,cap+h*.265,.48*r,.48*r,h*.135,blue,0,.032,.032,n)
  if(!near)return
  for(const [level,w,col] of [[.05,1,gold],[.395,.89,pearl],[.594,1,gold],[.679,1.09,light],[.859,.49,gold]]){
   ring(u,v,b+h*level,r*w,r*w,.28,col,level===.395?0:4,r*w,r*w,n)
  }
  for(let j=0;j<8;j++){
   const a=j*T/8,U=cos(a),V=sin(a)
   const pos=(d,t)=>[u+r*d*U,v+r*d*V,b+t*h]
   beam(pos(.91,.405),pos(.866,.55),.112*r,navy)
   beam(pos(.965,.418),pos(.914,.54),.064*r,light,4)
   if(close){
    beam(pos(1.086,.684),pos(.48,.878),.074,gold,4)
    const t=pos(1.025,.61)
    slab(t[0],t[1],t[2],r*.19,r*.19,h*.064,wine)
   }
  }
  beam([u,v,b+h],[u,v,b+h+3],.1,gold,4)
  face(P(u,v,b+h+3),P(u+r*.84,v-.55,b+h+2.25),P(u,v,b+h+1.4),wine,4)
 }
 // Split the gate into two piers. Leave the entire central passage open.
 for(const s of [-1,1]){
  solid(s*20,0,0,29,22,20,0xf5be92)
  slab(s*20,0,19,30,23,2,pearl)
  slab(s*20,0,21,28,20,4,teal)
  beacon(s*34,11,0,6.8,32,0xf3a37c)
  beacon(s*15,5,0,7,45,0xf3c6ae)
  beacon(s*24,-10,0,5,37,0xffd4a8)
  beacon(s*9,-6,20,4.5,38,0xfbd7b9)
  if(near)for(let i=0;i<6;i++){
   const u=s*(6.7+i*4.1)
   slab(u,11.18,1.3,1.9,.6,15,teal)
   slab(u,11.54,2,1.18,.1,12,light,4)
   star(f,u,11.8,17,1.03)
   slab(u+1.9*s,11.25,0,.36,.74,20,pearl)
  }
 }
 slab(0,0,14,13,22,15,0xffd8ab)
 beacon(0,-4,28,7.9,43,pearl)
 if(!near)return
 for(let i=0;i<20;i++){
  const q=(j,v,r)=>P(r*cos(PI*j/20),v,8.6+r*sin(PI*j/20))
  for(const v of [-11.2,11.2]){
   quad(q(i,v,5.48),q(i+1,v,5.48),P(5.48*cos(PI*(i+1)/20),v,14.5),P(5.48*cos(PI*i/20),v,14.5),pearl)
   bar(q(i,v,5.48),q(i+1,v,5.48),.19,gold,5,.19,4)
  }
  quad(q(i,-11.2,5.48),q(i+1,-11.2,5.48),q(i+1,11.2,5.48),q(i,11.2,5.48),blue)
 }
 for(const s of [-1,1])beam([5.48*s,11.2,0],[5.48*s,11.2,8.6],.19,gold,4)
 // Sapphire tide clock, twelve luminous hour marks and compass rose.
 beam([0,11.1,21.5],[0,11.8,21.5],5.86,gold)
 bar(P(0,11.85,21.5),P(0,12.05,21.5),5.4,blue,32)
 for(let i=0;i<12;i++){
  const tick=r=>[r*cos(i*T/12),12.16,21.5+r*sin(i*T/12)]
  beam(tick(4.22),tick(5.04),.15,pearl,4)
 }
 star(f,0,12.3,21.5,3.92)
 for(let i=0;i<12;i++)slab(0,-13+i*2.2,8.4,10.8,.14,.08,gold,4)
 slab(0,48,-.32,240,268,.55,0x5d9c62);roof(local,0,48,.23,240,268)
 slab(0,70,.23,24,219,.11,0xdba682,1);roof(local,0,70,.34,24,219)
 slab(0,61,.35,136,16,.08,0xf6ccab,1)
 for(let j=0;j<=38;j++)slab(0,j*4.5,.346,23.5,.08,.01,pearl)
 for(const s of [-1,1]){
  slab(s*10.7,77,.36,.36,206,.04,pearl,4)
  // Reflecting pools flank the clock bridge.
  ring(s*33,35,.25,19,14,.22,0x377c92,8,19,14,32)
  for(let j=0;j<12;j++){
   const a=j*T/12
   beam([s*33+cos(a)*2,35+sin(a)*2,.46],[s*33+cos(a)*6,35+sin(a)*6,3.2],.084,0x85fbff,4)
  }
  for(let i=0;i<12;i++){
   const v=13+i*14
   lamp(f,s*10,v,4.3)
   if(i<3||i>4){
    ring(s*12.4,v,.25,1.95,1.95,.58,pearl)
    bush(...P(s*12.4,v,.8),1.95,0x278074)
    if(close)for(let j=0;j<8;j++)oval(...P(s*12.4+cos(j*T/8)*1.33,v+sin(j*T/8)*1.33,1.53),.42,.37,.42,j%2?wine:gold,5)
   }
  }
  for(let i=-2;i<10;i++){
   const v=20+i*15
   f.tree(s*(i<3?59:43),v,11+i%4)
   f.tree(s*76,v,12+i%6)
  }
  // Pastry shops and kiosks with striped awnings along the parade avenue.
  for(let i=0;i<7;i++){
   const v=78+i*14,u=s*22,h=10+i%3*1.55,col=[wine,teal,0xe59747,0x805399][i%4]
   solid(u,v,0,14,13.7,h,0xffcf9a)
   slab(u,v,h,14.6,14,.65,pearl)
   ring(u,v,h+.65,9.9,9.9,4,col,0,4.8,4.8,8)
   slab(s*14.93,v,.66,.32,11,4.5,blue)
   for(let j=-5;j<=5;j++){
    slab(s*14.71,v+j,1.1,.2,.84,3,light,4)
    slab(s*14.1,v+j,4.66,2.64,.98,.46,j%2?col:pearl)
    if(j%2)slab(s*14.81,v+j,6,.48,1,2.5,teal)
   }
  }
  for(let i=0;i<8;i++){
   const v=20+i*14
   for(let j=0;j<10;j++){
    const u=10+2.8*j,w=10+2.8*(j+1),y=k=>6.5-1.8*sin(k*PI/10)
    beam([s*u,v,y(j)],[s*w,v,y(j+1)],.034,navy)
    ring(s*u,v,y(j)-.35,.19,.19,.38,j%2?gold:0xff8383,4,.19,.19,5)
   }
  }
 }
 for(let j=0;j<16;j++){
  const p=(i,r)=>P(cos(i*T/32)*r,61+sin(i*T/32)*r,.45)
  face(p(2*j,7.5),p(2*j-1,3),p(2*j+1,3),j%2?teal:gold)
 }
}
// Ribbons of clipped yew hedges, botanical terraces and two carnival pavilions.
function garden(f){
 const {beam,P,slab,ring,solid,close}=f
 for(let k=0;k<6;k++){
  for(let j=0;j<72;j++){
   const a=T*(j+.5*(k%2))/72,u=(116+k*13)*cos(a),v=45+(126+k*13)*sin(a)
   if(abs(u)<15&&v>130)continue
   const h=5+3.4*sin(j*113+k*301)
   const [x,y,z]=P(u,v,0)
   if(h>5.1)beam([u,v,-1],[u,v,h],.62,0x664039)
   bush(x,y+h*.26,z,h, [0x20675b,0x498648,0x295545,0x639648,0x4b7751][(j+2*k)%5])
  }
 }
 ring(0,-47,.25,37,31,.13,0x288d9e,8,37,31,56)
 for(const s of [-1,1]){
  for(const j of [0,1]){
   const u=s*64,v=74*j-26,r=j?13:16
   const color=s>0?wine:teal
   ring(u,v,.24,r,r,1.1,0xe9a073,0,r,r,24)
   for(let i=0;i<24;i++){
    const q=(i,d,h)=>[u+cos(T*i/24)*d,v+sin(T*i/24)*d,h]
    if(i%2===0)beam(q(i,r-2,1.32),q(i,r-2,10),.25,gold)
    face(P(...q(i,r+1,10)),P(...q(i+1,r+1,10)),P(u,v,18),i%2?pearl:color)
    beam(q(i,r+1,10),q(i+1,r+1,10),.12,light,4)
    if(close&&i%2===0){
     const [x,z]=q(i,r-4)
     slab(x,z,1.33,2.8,2.6,1.24,color)
     ring(x,z,2.55,1.6,1.6,.45,pearl)
    }
   }
   beam([u,v,1.31],[u,v,21],.32,teal)
   star(f,u,v,21.2,1.65)
  }
  slab(s*57,61,.42,77,8,.055,0xd59a72,1)
  slab(s*94,49,.25,8,196,.095,0xeabd81,1)
  slab(s*46,-12,.26,5,143,.08,0xdcb882)
  for(let j=0;j<5;j++){
   const v=84+18*j
   slab(s*63,v,.24,43,3,.23,pearl)
   for(let i=0;i<13;i++){
    const p=P(s*(45+i*3),v,1)
    bush(...p,1.62,j%2?0xef8d61:0xc33b68)
    if(i%3===0)f.tree(s*(45+i*3),v+6,10+j)
   }
  }
  for(let i=0;i<5;i++){
   const x=s*7,v=-18-i*8
   lamp(f,x,v,4.7)
  }
 }
 slab(0,-52,.35,13,77,.37,0x9d6861,1)
}
function cables(r,H,dist){
 for(const [i,s] of r.segs.entries()){
  if(dist(s.x,s.z)>s.l+2600)continue
  for(const k of [-2.65,2.65]){
   const q=j=>{const p=path(r,s.start+s.l*j/22,k);return [p.x,p.y,p.z]}
   for(let j=0;j<22;j++)bar(q(j),q(j+1),.098,navy,4)
  }
  if(!i)continue
  if(dist(s.x,s.z)<1550)for(let j=0;j<96;j++){
   const a=sin(j*313.672)*119,b=cos(j*78.42)*162
   const x=s.x+a,z=s.z+b,y=H(x,z)
   if(y>4&&abs(a*s.uz-b*s.ux)>12)bush(x,y-1,z,3+j%7,0x386854)
  }
  const h=H(s.x,s.z)
  for(let a of [-1,1]){
   const q=(w,y)=>[s.x+s.uz*w,y,s.z-s.ux*w]
   bar(q(a*4.5,h-3),q(a*1.1,s.y+1),.94,0x7f9b9f,6,.46)
   for(let j=0;j<6;j++){
    const Y=j=>(s.y-h)*j/6+h,R=j=>a*(4.5-j*.56)
    bar(q(R(j),Y(j)),q(-R(j+1),Y(j+1)),.23,0x57747b,4)
   }
   bar(q(-4,s.y+.85),q(4,s.y+.85),.55,pearl)
   bar(q(a*2.65,s.y),q(a*2.65,s.y+.97),.65,navy)
  }
 }
}
function station(f,i,end){
 const {slab,beam,roof,solid,ring,text,near,local}=f
 const village=i&&end,sea=!i,col=village?wine:teal
 slab(0,0,-3,82,75,3.22,0xc9b193);roof(local,0,0,.22,82,75)
 slab(0,0,.23,24,26,1.4,navy)
 slab(0,0,1.63,24,26,.29,gold)
 roof(local,0,0,1.92,24,26)
 if(near){
  // Boarding gallery, queuing rails, a display cabin and suspended stairs.
  for(const s of [-1,1]){
   for(let i=0;i<6;i++){
    const h=.5+.25*i,v=s*(16.55-i*.64)
    slab(0,v,.22,11,.69,h-.22,i%2?0xd4bc93:pearl)
    roof(local,0,v,h,11,.65)
    for(let a of [-1,1])slab(a*5.42,v,.22,.074,.074,h+1,teal)
   }
   for(let a of [-1,1]){
    beam([a*5.42,16.65*s,1.51],[a*5.42,13.2*s,2.85],.077,gold,4)
    for(let i=0;i<12;i++)slab(a*5.64,s*(11.7-i*.88),2+i*.58,2.33,.96,.31,pearl)
    slab(5.63*a,0,8.5,2.84,25,.46,teal)
    for(let k=0;k<7;k++)slab(4.3*a,k*1.73*s,8.94,.08,.13,1.35,pearl)
    slab(4.3*a,6*s,10.22,.13,12,.15,light,4)
   }
   for(let i=-2;i<=2;i++){
    slab(1.35*i,11.48*s,1.93,.46,1.68,1.05,teal)
    slab(1.35*i,11.48*s,2.98,.42,.77,.08,0x74ffab,4)
   }
  }
  for(let j=-1;j<=1;j+=2){
   slab(j*2.65,0,12.82,.13,25,.16,gold,4)
   slab(j*2.65,0,13.27,1.26,25,.62,navy)
  }
  slab(0,0,9.06,2.87,3.23,.92,sea?0xef5226:0x1ca4a8)
  slab(0,0,9.98,2.73,3.03,1.56,0x1d4263)
  slab(0,0,11.54,2.91,3.25,.22,pearl)
  slab(0,0,11.76,.16,.27,2.24,teal)
  for(let s of [-1,1])for(let i=-1;i<=1;i++)slab(i*1.32,s*1.53,9.9,.07,.07,1.68,light,4)
 }
 slab(0,0,14,27,26,1.25,col)
 slab(0,0,15.24,24,23,1.8,0x334a6a)
 for(let s of [-1,1]){
  solid(s*9,0,1.85,4.5,24,12.25,0x45919c,45)
  for(let j=-2;j<=2;j++)slab(s*10,j*5,0,1.4,1.2,14.55,col)
  slab(0,s*13,12.68,23,.39,2.2,navy)
  if(near){
   text(sea?'OCEAN':end?'NGONG PING':'TUNG CHUNG',0,s*13.26,13.12,1.13,light,4,s<0?PI:0)
   for(let j=-2;j<=2;j++)lamp(f,s*17.8,j*13,4.4)
  }
 }
 if(village){
  for(let j=0;j<3;j++){
   const w=19-4*j,d=8-1.4*j,y=16.8+j*2.1
   for(let s of [-1,1]){
    for(let k=-8;k<8;k++){
     const q=(i,t)=>[w*i/8*(1-t*.3),s*d*(1-t),y+2*t+1.6*(i/8)**6]
     quad(...[q(k,0),q(k+1,0),q(k+1,1),q(k,1)].map(p=>f.P(...p)),k%2?teal:0x297577)
     beam(q(k,0),q(k+1,0),.135,gold,4)
    }
   }
  }
  for(const s of [-1,1]){
   for(let j=0;j<6;j++){
    const u=s*(18+j*3.5)
    beam([u,-20,.25],[u,-20,5.2],.16,wine)
    ring(u,-20,3.35,.54,.54,1.33,0xff6b31,4,.58,.58,9)
   }
   beam([s*17,-20,5.2],[s*37,-20,5.2],.17,navy)
   for(let j=-2;j<=2;j++)f.tree(s*29,j*11,8+j)
  }
 }
 if(sea){
  for(let j=0;j<22;j++){
   const a=j*PI/21
   slab(13*cos(a),0,14+5*sin(a),2.09,26,.68,j%2?0x3185a0:0x55cfcb)
  }
 }
}
function headland(f,H){
 const {D,near,slab,ring,roof,local,beam}=f
 slab(18,18,-16,53,67,16.33,0xdad6bb);roof(local,18,18,.33,53,67)
 for(let i=0;i<11;i++){
  slab(42,5*i,0,.1,.12,1.53,navy)
  if(i<10)for(let h of [.56,1.39])slab(42,5*i+2.5,h,.12,5,.1,pearl)
 }
 for(let j=0;j<6;j++)lamp(f,4,j*9,4)
 const n=near?144:68
 const p=(j,w,h=0)=>{const q=coaster(j/n);return [q.x+q.uz*w,q.y+h,q.z-q.ux*w]}
 for(let j=0;j<n;j++){
  for(const k of [-.85,.85])bar(p(j,k),p(j+1,k),.207,0xf75432,5,.207,4)
  bar(p(j,0,-.62),p(j+1,0,-.62),.39,wine,5)
  bar(p(j,-1.18,-.17),p(j,1.18,-.17),.15,pearl,4)
  if(j%(near?6:4)===0){
   for(let k of [-1,1]){
    const b=p(j,k*3)
    b[1]=H(b[0],b[2])-2
    bar(b,p(j,k*.45,-.6),.56,0x247c84,6,.36)
   }
  }
 }
 // A marine observation tower and a sculpted jumping dolphin.
 ring(82,-10,-42,5,5,96,pearl)
 ring(82,-10,53,6,6,4,teal,0,11,11)
 ring(82,-10,57,11,11,4,0x278eac,45)
 ring(82,-10,61,11,11,2,gold,4,8,8)
 ring(82,-10,63,8,8,5,teal,0,.13,.13)
 if(!near)return
 for(let i=0;i<86;i++){
  const a=T*i/86,x=summit[0]+85+66*cos(a),z=summit[1]+58*sin(a)
  if(x<summit[0]+40)continue
  bush(x,H(x,z)-.8,z,5.5+i%4,i%3?0x397f57:0x5e905e)
 }
 for(let j=0;j<24;j++){
  const a=T*j/24
  ring(28+5*cos(a),23+5*sin(a),.55,.27,.27,.63,j%2?light:pearl,4)
 }
 const {P}=f
 ring(28,23,.4,5.2,5.2,.5,teal,8)
 for(let i=0;i<9;i++){
  const p=j=>[26+j*.57,23,5.6+sin(j*.38)*1.24-.22*j]
  const radius=j=>.16+.6*sin(j*.34)
  beam(p(i),p(i+1),radius(i),0x3886a4,0,radius(i+1))
 }
 face(P(28,23,6),P(29,23,7.76),P(29.4,23,5.72),teal)
 for(let s of [-1,1]){
  face(P(31,23,3.4),P(32.5,23+s*1.73,3),P(30.88,23,3.9),0x4e9daf)
  beam([27.5,23,.9],[29.8,23+s*1.5,4.5],.071,0xbdeffe,4)
 }
}
function pontoon({slab,roof,local,near}){
 slab(0,0,-.4,10,21,4.4,teal)
 roof(local,0,0,4,10,21)
 slab(0,0,3.77,10.25,21.15,.23,0xdba679)
 for(const s of [-1,1]){
  slab(4.95*s,0,4,.08,21,1.1,pearl)
  slab(0,0,4.008,.22,21,.016,pearl)
  if(near)for(let j=-5;j<=5;j++){
   slab(j*.92,s*10,4,.059,.09,1.12,pearl)
   slab(0,s*10,5.1,10,.1,.07,pearl)
  }
 }
}
