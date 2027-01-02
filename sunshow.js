import {track,anaRoutes,ridePhase} from './orange.js?v=26'
const {hypot,sin,cos,floor,abs}=Math
const palette=[0xff7841,0xffcd5e,0x46ffdd,0x64bdff,0xe591ff,0xff5486]
export function midway(c,clock,visible,actors){
 if(hypot(c.x-42500,c.z+24400)>1590)return
 if(c.trip!=null)actors.push({kind:'seat',phase:c.trip,id:9541,x:c.x,y:c.y,z:c.z,ux:sin(c.bearing),uz:cos(c.bearing),scale:1,grade:0,distance:0})
 const t=clock-(c.showAt??0),night=c.env?c.env.lamp>.55:c.light===2
 function add(kind,id,[x,y,z],phase,ux=0,uz=1,grade=0){
  const distance=hypot(c.x-x,c.y-y,c.z-z)
  if(distance<980&&visible(x,y,z,kind==='spark'?148:kind==='jets'?106:9))
   actors.push({kind,id,x,y,z,ux,uz,scale:1,distance,phase,grade})
 }
 if(night&&t%32<22&&hypot(c.x-42630,c.z+24080)<605)add('spark',920,[42630,47,-24047],t%32)
 if(hypot(c.x-42510,c.z+24890)<670)add('jets',921,[42510,41.4,-24884],t)
 for(let i=0;i<3;i++){
  const riding=c.trip===i
  const fraction=riding?c.rideFraction:clock/anaRoutes[i].secs
  const n=[6,24,7][i]
  for(let j=0;j<n;j++){
   if(riding&&!j)continue
   const u=ridePhase(i,fraction,j),p=track(i,u),q=track(i,u+.0001)
   const dx=q[0]-p[0],dz=q[2]-p[2],d=hypot(dx,dz)
   if(i===1)add('gondola',1000+j,p,j)
   else add(i?'train':'express',950+i*40+j,p,j,dx/d,dz/d,(q[1]-p[1])/d)
  }
 }
}
const glow=x=>x|0x4000000
export function midwayProp({kind,phase:t,distance},{box,P,quad},cam){
 const lit=glow(0xffd691),blue=0x143452
 if(kind==='seat'){
  if(t===2){
   box(0,-.62,.94,1.93,.11,.09,0xec4921)
   for(let s of [-1,1])box(s*.86,-1.54,.94,.12,.94,.12,blue)
  }else{
   const width=t?1.63:1.31,depth=t?1.74:2.8
   box(0,-1.65,0,width*2,.12,depth*2,blue)
   box(0,1.12,0,width*2,.12,depth*2,t?0xe79031:0x247164)
   for(let s of [-1,1]){
    box(0,-.74,s*depth,width*2,.06,.11,lit)
    for(let v of [-depth,depth])box(s*width,-1.54,v,.08,2.7,.08,blue)
    box(s*width,-.74,0,.11,.06,depth*2,lit)
   }
  }
 }else if(kind==='jets'){
  // Split each ballistic stream into short camera-facing ribbons.
  const night=cam.env?cam.env.lamp>.55:cam.light===2
  for(let i=-10;i<=10;i++){
   const H=(night?5:2)+(night?21:7)*(.5+.5*sin(2.8*t-.72*abs(i)))**2
   const k=night?glow(palette[(abs(i)+floor(t*1.3))%6]):0xc0e5ef
   for(let s of [-1,1]){
    const point=(u,w)=>P(i*8+s*4*u+u*3*sin(t+i)+w,H*4*u*(1-u),4*cos(i)-8*u)
    for(let j=0;j<10;j++)quad(point(j/10,-.24),point(j/10,.24),point((j+1)/10,.17),point((j+1)/10,-.17),k)
    if(night)for(let a=0;a<7;a++){
     const x=i*8+sin(a*71+i+t)*1.4,z=8+a*8+cos(a+t)
     quad(P(x,.03,z),P(x+1.8,.03,z),P(x+2.3,.03,z+4),P(x+.64,.03,z+4),k)
    }
   }
  }
 }else if(kind==='gondola'){
  const shade=palette[t%6]
  box(0,-1.65,0,3.57,1.08,3.94,shade)
  box(0,-.58,0,3.2,1.54,3.51,blue)
  box(0,1,0,3.6,.43,3.94,glow(shade))
  for(let s of [-1,1])box(0,-.54,1.77*s,.21,1.62,.1,lit)
 }else{
  box(0,.27,0,2.92,1.2,6.58,t?0xae3028:blue)
  box(0,1.47,0,2.94,.1,6.62,lit)
  box(0,1.57,0,2.73,1.41,6.29,0x315562)
  box(0,3,0,3.19,.37,6.94,0x174137)
  for(let s of [-1,1]){
   for(let k=-2;k<=2;k++)box(s*1.38,1.57,k*1.45,.14,1.46,.14,0xffc28a)
   for(let j of [-2,2])box(s*1.11,0,j,.48,.72,1.01,blue)
  }
  if(!t){box(0,3.37,2,.92,1.08,.88,blue);box(0,.8,3.32,.76,.46,.1,lit)}
 }
}
