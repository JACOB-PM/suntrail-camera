import {shenzhen,offset,widthOf} from './earth.js?v=26'
import {quad,face} from './engine.js?v=23'
import {bar,pole} from './losangeles.js?v=23'
const {min,max,abs,hypot,ceil,round}=Math
// Sample height only once. The mesh builder and the collision query both
// interpolate between these exact samples, even when the camera changes tile.
export function applyGrade(r,h,H){
 const {p,k,b}=r,span=offset(k,b),grade=k===0||k===8?.073:.108
 const path=[p[0],p[1]],levels=[(h[0]/100||max(.1,H(p[0],p[1])))+.096]
 for(let j=2;j<p.length;j+=2){
  const x=p[j-2],z=p[j-1],dx=p[j]-x,dz=p[j+1]-z,L=hypot(dx,dz),n=ceil(L/7)
  const a=h[j/2-1]/100,d=h[j/2]/100
  for(let i=1;i<=n;i++){
   const u=x+dx*i/n,v=z+dz*i/n,g=max(.1,H(u,v))
   const y=span?max(g+1.5,a+(d-a)*i/n):max(g,a-grade*L*i/n,d-grade*L*(1-i/n))
   path.push(u,v);levels.push(y+.096)
  }
 }
 r.p=Float32Array.from(path);r.levels=Float32Array.from(levels)
}
// Find the deck in plan, without extruding it into a solid wall below.
export function deckAt(row,x,z){
 const half=widthOf(row.k,row.b)*.5,p=row.p,h=row.levels
 let best=half*half,y
 for(let i=2;i<p.length;i+=2){
  const a=p[i-2],b=p[i-1],dx=p[i]-a,dz=p[i+1]-b
  if(abs(x-a)>abs(dx)+half||abs(z-b)>abs(dz)+half)continue
  const f=min(1,max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  const t=(x-a-f*dx)**2+(z-b-f*dz)**2
  if(t<=best){best=t;y=h[i/2-1]+f*(h[i/2]-h[i/2-1])}
 }
 return y
}
const pale=0xd5cbbd,shadow=0x787777
export function spanDetails(row,H,D,joins){
 const {p,levels:h,k,b}=row
 const half=widthOf(k,b)/2
 const sixth=!shenzhen&&k===2&&b===228&&row.l>=13770&&row.r<=14665&&row.d>750&&row.t<980
 const barrier=k===7?.86:.68
 let run=0,lastPier=-28,lastLamp=-35
 const points=[]
 for(let i=0;i<h.length;i++){
  const x=p[2*i],z=p[2*i+1],y=h[i]
  const a=max(0,i-1)*2,d=min(p.length-2,2*i+2)
  const dx=p[d]-p[a],dz=p[d+1]-p[a+1],len=hypot(dx,dz)||1
  if(i)run+=hypot(x-p[2*i-2],z-p[2*i-1])
  const point=(s,dy=0)=>[x+s*dz/len,y+dy,z-s*dx/len]
  const high=y-H(x,z)
  points.push({point,run})
  if(i===0||i===h.length-1){
   const key=x+','+z+','+round(y*10)
   if(joins.has(key)){
    const prev=joins.get(key)
    const pair=[point(half),point(-half)]
    if((pair[0][0]-x)*(prev[0][0]-x)+(pair[0][2]-z)*(prev[0][2]-z)<0)pair.reverse()
    for(let s=0;s<2;s++)face([x,y,z],prev[s],pair[s],0x626468,1)
   }else joins.set(key,[point(half),point(-half)])
  }
  if(i){
   const before=points[i-1].point
   // Continuous concrete soffit, parapets, and coping.
   quad(before(-half,-.84),point(-half,-.84),point(half,-.84),before(half,-.84),shadow)
   for(let side of [-1,1]){
    const t=half*side,r=(half-.24)*side
    const wall=max(0,min(1,(high-.36)*.68))*barrier
    quad(before(t,-.84),point(t,-.84),point(t,wall),before(t,wall),0xaca599)
    if(wall>.05&&D<890){
     quad(before(r),point(r),point(r,wall),before(r,wall),0x9c938a)
     quad(before(t,wall),point(t,wall),point(r,wall),before(r,wall),pale)
    }
   }
  }
  if(run-lastPier>34&&high>2.35&&i<h.length-1){
   const r=min(1.25,half*.23)
   pole(x,H(x,z)-.5,z,r,high-.22,0xa6a093,6,r*1.3)
   bar(point(-half*.86,-1.12),point(half*.86,-1.12),.62,0xb0aaa0,4)
   lastPier=run
  }
  if(run-lastLamp>43&&high>1.9&&k!==9&&D<540){
   const e=point(half-.2,.5),t=point(half-.2,7.1)
   bar(e,t,.077,0x545c64,4);bar(t,point(half-1.84,7.4),.075,0x545c64,4)
   bar(point(half-1.84,7.35),point(half-2.74,7.35),.119,0xffe9b0,4,.119,4)
   lastLamp=run
  }
 }
 if(!sixth)return
 const count=round(run/92)
 for(let j=0;j<count;j++)for(let s of [-1,1]){
  let prev
  for(let n=0;n<=18;n++){
   const t=n/18,u=run*(j+t)/count
   const m=max(1,points.findIndex(p=>p.run>=min(run,u)))
   const A=points[m-1],B=points[m],f=(u-A.run)/(B.run-A.run)
   const P=(d,y)=>{let a=A.point(d,y),b=B.point(d,y);return a.map((v,i)=>v+(b[i]-v)*f)}
   const height=4*t*(1-t)*(j===1?18:14)+.44
   const top=P(s*(half-.48+height*.132),height)
   if(prev)bar(prev,top,.86,0xf5e9d9,6,.86)
   if(n%2&&D<1050)bar(P(s*(half-.45),.35),top,.107,0xb5aca3,4)
   if(prev&&D<750)bar(prev.map((v,i)=>i===1?v-.86:v),top.map((v,i)=>i===1?v-.86:v),.12,0xffbd83,4,.12,4)
   prev=top
  }
 }
}
