// Rebuilt on a world switch, using the actual roofs, terrain, trees and pier.
// Conservative half-metre cells also catch thin obstacles at high speed.
const left=-176, south=-216, width=688, depth=880
const tops=new Float32Array(width*depth)
const col=x=>Math.floor((x-left)*2),row=z=>Math.floor((z-south)*2)
const {min,max}=Math
export function rebuildAirspace(world){
 tops.fill(0)
 for(const {verts:v} of world.values()){
  for(let i=0;i<v.length;i+=9){
   const y=max(v[i+1],v[i+4],v[i+7])
   if(y<=0)continue
   const a=v[i],b=v[i+3],c=v[i+6],d=v[i+2],e=v[i+5],f=v[i+8]
   const x0=max(0,col(min(a,b,c))),x1=min(width-1,col(max(a,b,c)))
   const z0=max(0,row(min(d,e,f))),z1=min(depth-1,row(max(d,e,f)))
   for(let j=z0*width;j<=z1*width;j+=width){
    for(let k=j+x0;k<=j+x1;k++)if(y>tops[k])tops[k]=y
   }
  }
 }
}
export const roof=(x,z)=>tops[row(z)*width+col(x)]
