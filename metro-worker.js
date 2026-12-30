import {build,warm} from './metromesh.js?v=19'
let pending,running=false
self.onmessage=async({data})=>{
 if(data.warm){warm().catch(()=>{});return}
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
