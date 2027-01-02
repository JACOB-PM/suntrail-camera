// World-space performances. The same clock and depth test are used for the
// viewfinder, paused poses and every sample of a long exposure.
import {routes,path,coaster,park,summit} from './hktrips.js?v=25'
const {sin,cos,PI,hypot,min,max,floor,abs}=Math,T=PI*2
const colors=[0xffbd52,0xff5985,0x56ffe3,0xa993ff,0xffeaac,0x65bcff]
const mod=(t,l)=>t-l*floor(t/l)
const glow=c=>0x4000000|c
export function festival(c,t,visible,list){
 const time=t-(c.showAt||0),night=c.env?c.env.lamp>.55:c.light===2
 const near=(x,z,r)=>hypot(c.x-x,c.z-z)<r
 function add(kind,id,x,y,z,ux,uz,phase,grade=0){
  list.push({kind,id,x,y,z,ux,uz,grade,scale:1,phase,distance:hypot(c.x-x,c.y-y,c.z-z)})
 }
 if(near(...park,780)){
  for(let j=0;j<4;j++){
   const x=park[0]+mod(time*3.45+26*j+52,104)-52
   add('float',800+j,x,8.48,park[1]-61,1,0,time*1.16+j*2)
  }
  if(night&&mod(time,32)<22)add('spark',870,park[0],8,park[1]+33,0,1,mod(time,32))
 }
 if(near(...summit,1100)){
  for(let j=0;j<2;j++)for(let i=0;i<6;i++){
   const q=coaster(t/17+.5*j-.009*i+.57)
   add('train',810+j*6+i,q.x,q.y+.12,q.z,q.ux,q.uz,j,q.grade)
  }
 }
 for(let i=0;i<2;i++){
  const r=routes[i]
  if(!r.points.some(([x,z])=>near(x,z,1530)))continue
  for(const side of [-1,1]){
   const gap=r.length/(i?33:9)
   for(let j=0;j<(i?33:9);j++){
    const d=mod(j*gap+side*(t*6+23),r.length)
    const p=path(r,d,side*2.65)
    if(c.trip===i&&side*(sin(c.bearing)*p.ux+cos(c.bearing)*p.uz)>0)continue
    if(!near(p.x,p.z,930)||!visible(p.x,p.y,p.z,6)||hypot(c.x-p.x,c.y-p.y,c.z-p.z)<4)continue
    add('cabin',900+j+(side+1)*50,p.x,p.y-3.92,p.z,p.ux,p.uz,i)
   }
  }
 }
 if(c.trip!=null)add('rail',888,c.x,c.y,c.z,sin(c.bearing),cos(c.bearing),c.trip)
 if(night&&near(4280,-8020,2500)){
  add('laser',871,4120,0,-8750,0,1,time)
  if(mod(time,32)<22)add('spark',872,4300,0,-8310,0,1,mod(time,32))
 }
}
export function prop(a,{box,form,rect,P,quad,tri},c){
 const {id,kind,phase:t}=a,lit=glow(0xffdc86),ink=0x162e4c
 if(kind==='rail'){
  if(t===2){
   box(0,-1.78,0,7,.13,11,0xd9a571)
   for(let s of [-1,1]){
    box(0,-.6,s*5.4,7,.06,.081,lit);box(s*3.4,-.6,0,.08,.08,10.8,lit)
    for(let i=-4;i<=4;i++)box(s*3.4,-1.67,i*1.3,.063,1.08,.063,ink)
   }
  }else{
   box(0,-1.79,0,2.78,.09,2.9,ink)
   box(0,.98,0,2.8,.1,3,ink)
   for(const s of [-1,1]){
    box(0,-.87,s*1.4,2.72,.05,.06,0xbfcfdf)
    box(s*1.35,-.87,0,.07,.049,2.8,ink)
    for(const k of [-1,1])box(s*1.35,-1.75,k*1.41,.088,2.75,.092,ink)
   }
  }
 }else if(kind==='cabin'){
  const col=t?0x15a4ae:0xf15a30
  form(rect(0,0,0,1.06,1.2),rect(0,.74,0,1.42,1.52),col)
  form(rect(0,.74,0,1.42,1.52),rect(0,2.47,0,1.38,1.5),0x24405c)
  box(0,2.47,0,2.93,.23,3.16,col)
  box(0,2.69,0,.18,1.25,.24,ink);box(0,3.89,0,.4,.21,1.15,ink)
  for(let s of [-1,1]){
   box(s*1.42,.89,0,.06,1.41,.105,0xfaf0cc)
   box(0,.81,s*1.53,2.73,.07,.06,lit)
   box(0,.92,s*1.52,.091,1.61,.08,col)
  }
 }else if(kind==='train'){
  const col=t?0xffb646:0x18cfe3
  box(0,.04,0,2.18,.84,2.58,col);box(0,.07,1.31,1.73,.2,.09,lit)
  box(0,.62,-.84,2.12,1.21,.41,ink)
  for(const s of [-1,1]){
   box(s*.51,.88,0,.63,.74,.48,0xc74d62);box(s*.51,1.63,0,.37,.4,.39,0xe6b48a)
   box(s*.51,2,0,.4,.14,.41,ink)
  }
 }else if(kind==='float'){
  const color=colors[id%6]
  for(let s of [-1,1])for(let v of [-1,1])box(s*1.24,.02,v*1.69,.41,.69,.76,ink)
  box(0,.34,0,3.28,.95,5.83,color)
  for(const h of [.42,1.21])box(0,h,0,3.36,.14,5.96,lit)
  box(0,1.28,0,2.3,.62,2.8,0x22466a)
  // Turning paper lantern petals around a gilded spindle.
  box(0,1.7,0,.19,3.82,.19,lit)
  for(let i=0;i<9;i++){
   const u=t+i*T/9,r=1.73+.21*sin(t*2)
   const q=(angle,R,h)=>P(cos(angle)*R,h,sin(angle)*R)
   const tip=q(u,r,4.8+.5*cos(2*t+i))
   quad(P(0,1.88,0),q(u-.35,r,3.58),tip,q(u+.35,r,3.58),glow(colors[(i+id)%6]))
   tri(q(u,r,3.52),tip,q(u+.11,r,3.64),lit)
  }
  form(rect(0,4.95,0,.06,.06),rect(0,5.65,0,.45,.45),lit)
  form(rect(0,5.65,0,.45,.45),rect(0,6.64,0,.02,.02),lit)
 }else streaks(a,quad,c)
}
function streaks(a,quad,c){
 const {phase:t}=a,sw=sin(c.yaw),cw=cos(c.yaw)
 // Tapered ribbons face the lens. Their positions stay fixed in space.
 function strip(p,q,w,col,e=.4){
  const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],u=x*cw-z*sw
  const s=w/(hypot(u,y)||1),dx=-cw*y*s,dy=u*s,dz=sw*y*s
  const edge=([x,y,z],k)=>[x+k*dx,y+k*dy,z+k*dz]
  quad(edge(p,1),edge(p,-1),edge(q,-e),edge(q,e),glow(col))
 }
 if(a.kind==='laser'){
  const towers=[[2990,413,-8305],[3310,300,-8920],[3530,367,-8942],[3840,283,-8810],[4430,367,-8859],[4960,310,-8460]]
  towers.forEach(([x,y,z],i)=>{
   const col=colors[(i+floor(t/3))%6],dx=sin(t*.68+i)*375
   for(let j=-1;j<=1;j++)strip([x,y-5,z],[x+dx+135*j,y+258,z+64],1.64,col,.16)
   for(let j=0;j<17;j++)strip([x+7*sin(j*77+t),.44,z+160+20*j],[x+18*cos(j*8+t),.44,z+171+20*j],3.4,col)
  })
  return
 }
 const bay=a.id===872,S=bay?5.4:1
 for(let i=0;i<29;i++){
  const age=t-i*.72+.25,duration=a.duration||0
  if(age+duration<-.6||age>2.26)continue
  const x=a.x+S*[-52,53,-22,29,0,68,-66][i%7],z=a.z+S*13*sin(i*72)
  const y=a.y+S*(49+((i*31)%36)),r=S*(17+((i*17)%12)),col=colors[i%6]
  if(age+duration<0){
   strip([x,y+age*66*S,z],[x,y+(age-.21)*66*S,z],.32*S,0xffd05d)
   continue
  }
  const n=74
  for(let j=0;j<n;j++){
   const a=j*2.39996+i,T=i%3===0?.18*sin(j*.39):j*2/n-1,R=Math.sqrt(1-T*T),b=(.83+.17*cos(j*3))
   const p=h=>{
    const f=r*(1-Math.exp(-1.9*h))*b
    return [x+f*R*cos(a),y+f*R*sin(a)-r*.13*h*h,z+f*T]
   }
   if(age>1.55+.7*Math.abs(sin(j*211)))continue
   const h=max(0,age-.175-.138*abs(cos(j)))
   const end=min(age+duration,2.24),steps=duration>.1?5:1
   for(let k=0;k<steps;k++){
    const A=h+(end-h)*k/steps,B=h+(end-h)*(k+1)/steps
    strip(p(B),p(A),S*(.13+.18*(k+1)/steps-.04*h),j%5?col:0xffe9ab,k?.81:.13)
   }
   strip(p(end),p(max(0,end-.08)),S*.33,0xfff0c4,.62)
  }
  if(bay)for(let j=0;j<14;j++){
   const v=z+36+j*12,xx=x+sin(j*5.4+t)*15
   strip([xx,.39,v],[xx+6,.39,v+8],4.4,col)
  }
 }
}
