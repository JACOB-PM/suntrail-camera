// The original tile indices and the tangent plane remain unchanged.
const {min,max,floor,abs,sin,cos,hypot}=Math
const seam=32768
export function eastHeight(x,z,edge){
 const u=min(1,(x-seam)/1050),h=min(1,max(0,(hypot(x-42500,z+24400)-1320)/3300))
 const hill=min(1,max(0,(z+14000)/11000))
 const y=41+h*(9*cos(z/704)+7*sin(x/830)+hill*(227+88*cos(x/794)+91*sin(z/1092)))
 return edge+(y-edge)*u*u*(3-2*u)
}
export const freeway=[[32776,-16344],[34300,-17450],[35750,-18150],[38400,-20375],[40000,-21470],[41400,-22550],[42880,-23300],[43420,-23900],[43860,-25400],[44900,-26500],[48000,-28500],[53400,-31700]]
const ramp=[[43150,-23600],[43152,-23700],[43100,-23740],[43100,-24460]]
export function orangeRows(X,Z,R,overview=false){
 const rows=[]
 function add(k,b,m,p,l,r,d,t){
  if(l>X+R||r<X-R||d>Z+R||t<Z-R)return
  rows.push({k,b,m,p,l,r,d,t,x:(l+r)/2,z:(t+d)/2})
 }
 function road(x,z,u,v,k,b,m=0){
  add(k,b,m,[x,z,u,v],min(x,u),max(x,u),min(z,v),max(z,v))
 }
 // Carriageways start at the endpoints in cell 95, with matching traffic directions.
 for(let s of [-1,1])for(let i=1;i<freeway.length;i++){
  const [x,z]=freeway[i-1],[u,v]=freeway[i]
  let a=i===1?(s===1?[32781.25,-16331.75]:[32770.75,-16356.25]):[x+7*s,z+11*s]
  let b=[u+7*s,v+11*s]
  if(s>0)[a,b]=[b,a]
  road(...a,...b,0,21,22069)
 }
 for(let i=1;i<ramp.length;i++)road(...ramp[i-1],...ramp[i],1,2)
 const clear=(x,z,r)=>freeway.every(([u,v],i)=>{
  if(!i||u<x-r||freeway[i-1][0]>x+r)return true
  const [a,b]=freeway[i-1],dx=u-a,dz=v-b
  return abs((x-a)*dz-(z-b)*dx)>r*hypot(dx,dz)
 })
 const W=220,D=240
 for(let i=max(-42,floor((X-R-42000)/W)-1);i<=min(51,floor((X+R-42000)/W));i++){
  const x=42000+i*W
  for(let j=max(-48,floor((Z-R+25180)/D)-1);j<=min(55,floor((Z+R+25180)/D));j++){
   const z=-25180+j*D,park=i>=0&&i<5&&j>=0&&j<6
   if(!park||i===0)road(x,z,x,z+D,i%5?4:2,i%5?2:6,i===5?31964:0)
   if(!park||j===0)road(x,z,x+W,z,j%6?4:2,j%6?2:6,j===0?27813:j===6?10553:0)
   if(park||overview)continue
   const seed=abs(i*137+j*263+17),hotel=(i===5||i===-1)&&j>=0&&j<6
   if(!hotel&&seed%13===1)continue
   const n=hotel?2:seed%5===0?2:4
   for(let a=0;a<n;a++)for(let b=0;b<2;b++){
    const k=seed+a*17+b*23,u=x+(a+.5)*W/n,v=z+56+126*b
    const w=n===2?33:12+k%6,h=n===2?36:13+k%14
    if(!clear(u,v,32+hypot(w,h)))continue
    add(16,hotel?5:n===2?3:4,hotel?290+k%220:n===2?82+k%88:48+k%39,
      [u-w,v-h,u+w,v-h,u+w,v+h,u-w,v+h],u-w,u+w,v-h,v+h)
   }
  }
 }
 return rows
}
