import {frame} from './frames.js?v=14'
import {quad,face,tint,seedAt} from './engine.js?v=14'
import {bar,label,palm} from './losangeles.js?v=14'
const {cos,sin,abs,PI,max,min}=Math
export const T=2*PI, pearl=0xe8e8e2,steel=0x98aab6,ink=0x233743,glass=0x49768b,gold=0xfac378
// A site uses metres along the facade, out toward its front, and above grade.
// Non-rectangular landing surfaces use the same polygon as the visible structure.
export function studio([x,z,r,angle,draw],H,D,local){
 const y=H(x,z),f=frame(x,y,z,angle),{P,slab,roof}=f
 seedAt(x*1891+z)
 const near=D<760,close=D<330
 function hit(points,h,solid=true,water=false){
  if(D>1250)return
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[2])
  local.push({k:water?17:16,p:points.flatMap(p=>[p[0],p[2]]),x,z,l:min(...xs),r:max(...xs),d:min(...zs),t:max(...zs),...water?{}:{[solid?'roof':'skyRoof']:y+h}})
 }
 const solid=(u,v,b,w,d,h,c,m=0)=>{slab(u,v,b,w,d,h,c,m);if(D<1140)roof(local,u,v,b+h,w,d,true)}
 const tree=(u,v,h=12)=>{const [a,,b]=P(u,v,0);palm(a,b,h,H(a,b)-.08,false)}
 const beam=(a,b,r,col,m=0,rb=r)=>bar(P(...a),P(...b),r,col,5,rb,m)
 const text=(s,u,v,h,size,c,m=4,turn=0)=>label(s,...P(u,v,h),size,c,angle+turn,m,.117,.678)
 const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*T/n,i))
 // Revolved / elliptical surfaces. All radii rather than diameters.
 function ring(u,v,b,w,d,h,col,m=0,W=w,A=d,n=near?48:24,cap=true){
  const bottom=loop(n,a=>P(u+w*cos(a),v+d*sin(a),b)),top=loop(n,a=>P(u+W*cos(a),v+A*sin(a),b+h)),center=P(u,v,b+h)
  for(let i=0;i<n;i++){
   const j=(i+1)%n,a=(i+.5)*T/n
   quad(bottom[i],bottom[j],top[j],top[i],m===4?col:tint(col,.88-.16*cos(a)+.09*sin(a)),m===45&&abs(cos(a))>.707?35:m)
   if(cap)face(top[i],top[j],center,tint(col,1.062),m===4?4:0)
  }
  return top
 }
 const line=(fn,n,r,c,m=0)=>{let a=fn(0);for(let i=1;i<=n;i++){const b=fn(i/n);bar(a,b,r,c,4,r,m);a=b}}
 const arcades=(w,v,h,n,c=pearl,u=0,b=0)=>{
  const R=w/n/2
  for(let i=0;i<n;i++){
   const x=u-w/2+(2*i+1)*R
   slab(x,v,b,2*R,.75,h,ink)
   for(let j=0;j<10;j++){
    const p=(i,k)=>P(x+R*k*cos(PI*i/10),v+.48,b+h-R+R*k*sin(PI*i/10))
    quad(p(j,.82),p(j+1,.82),p(j+1,1),p(j,1),c)
    quad(p(j,1),p(j+1,1),P(x+R*cos(PI*(j+1)/10),v+.48,b+h),P(x+R*cos(PI*j/10),v+.48,b+h),c)
   }
   slab(x-R,v+.12,b,.36*R,1.09,h-R,c)
   if(i===n-1)slab(x+R,v+.12,b,.36*R,1.09,h-R,c)
   slab(x,v+.42,b,.11,.14,h-1,steel)
   slab(x,v+.44,b+h-R,1.7*R,.16,.13,gold,4)
  }
 }
 draw({...f,x,y,z,D,angle,local,H,near,close,hit,solid,tree,beam,text,ring,line,arcades,loop})
}
