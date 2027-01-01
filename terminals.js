// World Way: the terminal bars follow the bearing of the central loop.
// U runs left to right when seen from the curb, V points towards the road.
import {quad,face,tint} from './engine.js?v=23'
import {studio,pearl,steel,ink,glass} from './architecture.js?v=23'
const {PI,sin,cos,abs}=Math
const navy=0x143457,sea=0x226995,sky=0x79d4ee,apron=0xa9a9a8
// x,z, bearing, label, width, pier length, pier offset
const north=.118,south=PI+north
const plan=[
 [-1948,-9332,north,'1',188,163,-9],
 [-2150,-9356,north,'2',211,144,-51],
 [-2391,-9385,north,'3',269,114,-49],
 [-2678,-9529,PI/2+north,'B',321,0,0],
 [-2466,-9695,south,'4',177,119,16],
 [-2277,-9673,south,'5',198,135,5],
 [-2072,-9649,south,'6',208,252,-7],
 [-1876,-9626,south,'7',181,243,5],
 [-1702,-9605,south,'8',165,215,-54]
]
// Only remove the building outlines superseded by the new concourses.
// Retain the Theme Building, parking structures, bridges and road network.
export function oldTerminal(x,z){
 if(x< -3300||x> -1500||z< -10000||z> -9000)return false
 return [[-2743,-9668],[-1831,-9774],[-2024,-9804],[-3237,-9586],
  [-2445,-9334],[-1930,-9253],[-1656,-9746],[-2227,-9309],[-2495,-9786]]
  .some(([a,b])=>abs(a-x)<3&&abs(b-z)<3)
}
export function drawAirport(H,dist,local){
 for(const [x,z,a,id,w,len,offset] of plan){
  const d=dist(x,z)
  if(d<4300)studio([x,z,0,a,f=>terminal(f,id,w,len,offset)],H,d,local)
 }
 const d=dist(-2860,-9590)
 if(d<4300)studio([-2860,-9590,0,PI/2+north,international],H,d,local)
}
// A static narrow-body with a tapered fuselage, swept wings and tail.
function parked(f,u,v,s){
 const {P}=f,[X,,Z]=P(u+s*12,v,0),base=f.H(X,Z)-f.y
 const pt=(x,y,h)=>P(u+s*x,v+s*y,h+base)
 const beam=([a,b,c],[d,e,g],...args)=>f.beam([a,b,c+base],[d,e,g+base],...args)
 const strips=[[-4,.3],[-2,1.6],[1,2],[22,2],[28,1.64],[34,.27]]
 const p=(j,i)=>{let [x,r]=strips[j],a=i*PI/5;return pt(x,r*cos(a),3.42+r*sin(a)+Math.max(0,x-25)*.12)}
 for(let j=1;j<strips.length;j++)for(let i=0;i<10;i++)
  quad(p(j-1,i),p(j,i),p(j,i+1),p(j-1,i+1),j===5?sea:i>=5?0xb5c3cf:pearl)
 for(let k of [-1,1]){
  quad(pt(8,0,3),pt(16,k*17,4.5),pt(17.5,k*17,4.5),pt(15,0,3),0xe7ebf0)
  face(pt(26,0,4.6),pt(33,k*6,5.2),pt(35,0,4.6),steel)
  beam([u+s*8,v+k*6,2.13],[u+s*12,v+k*6,2.13],1.15,navy)
  beam([u+s*1,v+k*1.98,3.7],[u+s*22,v+k*1.98,3.7],.15,sea)
  for(let x of [1,15])beam([u+s*x,v+k,2.6],[u+s*x,v+k,-.4],.22,ink)
 }
 quad(pt(24,0,5),pt(30,0,12),pt(33,0,12),pt(33,0,4.42),sea)
 face(pt(27,0,6),pt(32,0,11),pt(32,0,8),0xffad52)
}
function gates(f,u,v,count,side,planes){
 const {slab,beam}=f
 for(let i=0;i<count;i++){
  const z=v+45*i
  slab(u+side*7,z,4.2,16,3.9,3.7,pearl)
  slab(u+side*7,z,5.3,16,4,1.35,glass,51)
  slab(u+side*15,z,3.98,4.8,5.1,4,steel)
  slab(u+side*15,z,-1,1.6,2,5,ink)
  if(planes&&i%2===0&&f.D<1950)parked(f,u+side*17,z,side)
  if(f.near)beam([u+side*17,z-.11,.15],[u+side*66,z-.11,.15],.18,0xffc339)
 }
}
function terminal(f,id,w,len,off){
 const {solid,slab,text,beam,near,roof,local}=f
 const big=id==='B',h=big?29:17+(Number(id)%3)*1.5
 solid(0,0,-7,w,61,h+7,0x406783,51)
 slab(0,0,h,w+2,64,1.38,pearl)
 slab(0,30.8,1,w,1,5,navy,51)
 // Upper departures deck and covered lower walk. No full-height collision
 // volume across the road beneath the upper deck.
 slab(0,41,6.35,w,21,1,steel)
 roof(local,0,41,7.35,w,21)
 if(big){
  slab(0,56,6.35,w-64,10,1,steel)
  roof(local,0,56,7.35,w-64,10)
 }else slab(0,51.5,7.35,w,.41,.84,pearl)
 slab(0,44,7.351,w,14,.06,0x4f5962)
 if(f.D<1650)for(let i=0;i<w-5;i+=9)for(let j of [42,46])
  slab(i+2.5-w/2,j,7.416,5,.23,.05,pearl)
 slab(0,38,13.7,w,16,.61,pearl)
 slab(0,46,13.85,w,.3,.29,sky,4)
 for(let j=0;j<w/22;j++){
  const x=-w/2+10+j*22
  slab(x,44,-5,1.3,1.3,12,steel)
  if(near){
   beam([x,39,7.35],[x,44,13.9],.26,pearl)
   beam([x,39,7.35],[x,35,13.9],.21,pearl)
   for(let k=-2;k<=2;k++)slab(x+4*k,30.83,-1,.21,.63,h+1,steel)
  }
 }
 if(big){
  waves(f,w,0,h+1.35,8,75)
  slab(0,31.6,16,117,1.5,10,navy)
  text('TOM BRADLEY INTERNATIONAL',0,32.5,19,3.95,pearl)
  for(let s of [-1,1])slab(s*85,-70,2,30,83,14,steel,51)
 }else{
  if(id==='3'||id==='6')waves(f,w,0,h+1.4,5,60)
  else for(let i=-2;i<=2;i++){
   slab(i*w/5,-3,h+1.35,w*.132,35,1.7,apron)
   for(let k=-1;k<=1;k++)slab(i*w/5,-3+k*10,h+3.1,w*.105,6,.32,glass,51)
  }
  solid(off,-30-len/2,-5,37,len,17,glass,51)
  slab(off,-30-len/2,12,39,len+1,1.6,pearl)
  solid(off,-30-len,-5,id==='3'?95:46,37,19,0x44678a,51)
  const end=id==='3'?95:46
  slab(off,-30-len,14,end+2,39,1.44,pearl)
  for(let k=0;k<2;k++)slab(off,-30-len,4+k*5,end+.7,37.9,.51,pearl)
  if(f.D<1600)for(let k=0;k<end/5;k++)slab(off-end/2+k*5,-30-len,1,.42,38,13,steel)
  for(let side of [-1,1])gates(f,off+side*18,-30-len+22,Math.floor((len-15)/45),side,side===1||len>200)
 }
 for(let side of [-1,1]){
  const x=side*w*.35
  slab(x,32,10,13,2,14,sea)
  text(id,x,33.1,13,8,pearl)
  if(near){
   slab(x,46.5,10.6,27,1,3.6,navy)
   text('DEPARTURES  '+id,x,47.1,11.65,1.54,pearl)
   slab(x,51.9,3.41,25,.42,2.8,navy)
   text('ARRIVALS  '+id,x,52.2,4.13,1.39,sky)
  }
 }
}
function waves(f,w,v,h,n,depth){
 const {P}=f
 for(let j=0;j<n;j++){
  const pt=(i,s,dy=0)=>P(w*((j+i/10)/n-.5),v+s*depth/2,h+9*sin(PI*i/10)+dy)
  for(let i=0;i<10;i++){
   quad(pt(i,-1),pt(i,1),pt(i+1,1),pt(i+1,-1),tint(pearl,.92+.16*cos(i*PI/10)))
   for(let s of [-1,1])quad(pt(i,s),pt(i+1,s),pt(i+1,s,-1.4),pt(i,s,-1.4),steel)
  }
 }
}
function international(f){
 const {solid,slab}=f
 solid(0,0,-5,665,40,23,glass,51)
 waves(f,665,0,18,15,48)
 solid(0,-370,-6,485,46,23,glass,51)
 waves(f,485,-370,17,12,50)
 for(let side of [-1,1]){
  // Rotate the gate frame so that the two long north/south piers
  // use the same jet bridges as the domestic concourses.
  for(let x of [0,-370]){
   const g={...f,P:(u,v,h)=>f.P(-v,u,h),slab:(u,v,h,w,d,...a)=>slab(-v,u,h,d,w,...a),
    beam:([u,v,h],[b,c,k],...a)=>f.beam([-v,u,h],[-c,b,k],...a)}
   if(x===0&&side===1){
    for(let j of [-1,1])gates(g,20,j*216-45,3,side,false)
   }else gates(g,x+side*22,x?-205:-290,x?10:14,side,true)
  }
 }
}
