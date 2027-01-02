import {quad,tint} from './engine.js?v=23'
import {inscription} from './storefronts.js?v=26'
// Local u follows the road / rail. Positive v is on the right of forward travel.
export function frame(x,y,z,a,grade=0){
 const c=Math.cos(a),s=Math.sin(a)
 const P=(u,v,h)=>[x+u*c+v*s,y+h+grade*u,z+u*s-v*c]
 function slab(u,v,h,w,d,H,col,kind=0){
  let l=u-w/2,r=u+w/2,f=v+d/2,b=v-d/2,t=h+H
  let A=P(l,f,h),B=P(r,f,h),C=P(r,b,h),D=P(l,b,h),E=P(l,f,t),F=P(r,f,t),G=P(r,b,t),I=P(l,b,t)
  quad(A,B,F,E,col,kind);quad(D,C,G,I,tint(col,.84),kind)
  quad(B,C,G,F,tint(col,.74),kind);quad(A,D,I,E,tint(col,.92),kind)
  quad(A,B,C,D,tint(col,.52));quad(E,F,G,I,tint(col,1.13),kind===1?1:0)
 }
 const sign=(name,u,v,h,H,col,m=4)=>inscription(name,...P(u,v,h),v>0?a:a+Math.PI,H,col,m)
 function roof(local,u,v,h,w,d,solid=false){
  let ps=[P(u-w/2,v-d/2,h),P(u+w/2,v-d/2,h),P(u+w/2,v+d/2,h),P(u-w/2,v+d/2,h)]
  const xs=ps.map(p=>p[0]),zs=ps.map(p=>p[2])
  local.push({k:16,p:ps.flatMap(p=>[p[0],p[2]]),x,z,l:Math.min(...xs),r:Math.max(...xs),d:Math.min(...zs),t:Math.max(...zs),[solid?'roof':'skyRoof']:y+h})
 }
 return {P,slab,sign,roof}
}
