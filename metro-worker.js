import {build} from './metromesh.js?v=10'
let pending,running=false
self.onmessage=async({data})=>{
 pending=data
 if(running)return
 running=true
 while(pending){
  const {x,z,id}=pending;pending=null
  try{
   const frame=await build(x,z)
   if(!pending)self.postMessage({id,frame},frame.mesh.flatMap(b=>[b.verts.buffer,b.cols.buffer]))
  }catch(e){self.postMessage({id,error:e.message})}
 }
 running=false
}
