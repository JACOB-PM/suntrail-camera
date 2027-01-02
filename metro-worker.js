import {binary,jsonBin} from './earth.js?v=21'
// Start the largest downloads without waiting for architecture, rail and
// rendering modules. Pass the promises once, then drop the temporary refs.
async function bootstrap(){
 const early={dem:binary('dem'),land:binary('land'),towers:jsonBin('towers'),grades:jsonBin('grades')}
 for(const job of Object.values(early))job.catch(()=>{})
 const mod=await import('./metromesh.js?v=25')
 mod.warm(early).catch(()=>{})
 return mod.build
}
const builder=bootstrap()
builder.catch(()=>{})
let pending,running=false
self.onmessage=async({data})=>{
 if(data.warm)return
 pending=data
 if(running)return
 running=true
 while(pending){
  const {x,z,id}=pending;pending=null
  try{
   const build=await builder
   const frame=await build(x,z)
   if(!pending)self.postMessage({id,frame},frame.mesh.flatMap(b=>[b.verts.buffer,b.cols.buffer]))
  }catch(e){self.postMessage({id,error:e.message})}
 }
 running=false
}
