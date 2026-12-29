// Project the entire mesh along the light ray once, never while panning.
// The result stores the tallest surface seen at each light-space sample.
export const resolution=1536
export let heights=null,revision=0
export let shiftX=0,shiftZ=0
let lx=0,lz=0,state=-1
const {min,max,ceil,floor,abs}=Math,S=resolution
export function resetLight(){state=-1;heights=null}
export function makeLight(world,mode,origin){
 if(mode===state)return
 state=mode;revision++
 lx=mode===1?1.17:.55;lz=mode===1?-1.64:-.31
 shiftX=origin?origin.x+origin.y*lx:0;shiftZ=origin?origin.z+origin.y*lz:0
 if(heights)heights.fill(0)
 else heights=new Float32Array(S*S)
 for(const {verts:v,cols} of world.values())for(let k=0,i=0;i<v.length;i+=9,k++){
  const a=v[i+1],b=v[i+4],c=v[i+7]
  if(max(a,b,c)<.12||cols[k]>>>24===8)continue
  const x0=(v[i]+a*lx-shiftX+256)*3,z0=(v[i+2]+a*lz-shiftZ+234)*3
  const x1=(v[i+3]+b*lx-shiftX+256)*3,z1=(v[i+5]+b*lz-shiftZ+234)*3
  const x2=(v[i+6]+c*lx-shiftX+256)*3,z2=(v[i+8]+c*lz-shiftZ+234)*3
  const left=max(0,ceil(min(x0,x1,x2))),right=min(S-1,floor(max(x0,x1,x2)))
  const top=max(0,ceil(min(z0,z1,z2))),bottom=min(S-1,floor(max(z0,z1,z2)))
  if(left>right||top>bottom)continue
  const det=(x1-x0)*(z2-z0)-(x2-x0)*(z1-z0)
  if(abs(det)<1e-5)continue
  const du=(z2-z0)/det,dv=(z0-z1)/det,p=(x0-x2)/det,q=(x1-x0)/det
  for(let z=top;z<=bottom;z++){
   let u=(left-x0)*du+(z-z0)*p,w=(left-x0)*dv+(z-z0)*q
   for(let j=z*S+left,end=z*S+right;j<=end;j++,u+=du,w+=dv){
    if(u<-.00001||w<-.00001||u+w>1.00001)continue
    let h=a+u*(b-a)+w*(c-a)
    if(h>heights[j])heights[j]=h
   }
  }
 }
}
export function shade(x,y,z){
 let a=(x+y*lx-shiftX+256)*3,b=(z+y*lz-shiftZ+234)*3
 if(a<0||b<0||a>=S-1||b>=S-1)return 0
 const i=floor(b)*S+floor(a),h=y+.46
 a-=floor(a);b-=floor(b)
 return ((heights[i]>h)*(1-a)+(heights[i+1]>h)*a)*(1-b)+((heights[i+S]>h)*(1-a)+(heights[i+S+1]>h)*a)*b
}
