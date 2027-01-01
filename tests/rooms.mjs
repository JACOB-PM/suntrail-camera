import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
if(!process.argv[2]){
 for(const region of ['sz','metro','hk'])execFileSync(process.execPath,[fileURLToPath(import.meta.url),region],{stdio:'inherit'})
 process.exit(0)
}
globalThis.location={search:'?city='+process.argv[2]}
global.fetch=async url=>new Response(await readFile(url))
const {spots}=await import('../spots.js?v=21')
const {rooms,roomView}=await import('../rooms.js?v=21')
const {briefs,checkShot,nearbyBrief}=await import('../briefs.js?v=21')
const {build}=await import('../metromesh.js?v=22')
const {register,siteAt,setDown,regionalStep,requestFrame,clearRegion,neighbourhood}=await import('../range.js?v=22')
if(process.argv[2]==='hk'){assert.equal(briefs.length,10);assert.equal(rooms.length,2)}
for(const b of briefs)for(const step of b.steps){
 const p=step.spot
 const c=p.room?roomView(b.room,true):{...p,light:step.light??p.light,flying:!!p.h,focal:step.tele?55:24}
 assert.equal(nearbyBrief(c)?.id,b.id,p.name)
 assert.equal(checkShot(c,step,c.room),'',p.name)
 assert.ok(checkShot({...c,yaw:c.yaw+Math.PI},step,c.room),p.name)
 if(step.tele)assert.ok(checkShot({...c,focal:23},step))
 if(step.light!=null)assert.ok(checkShot({...c,light:(c.light+1)%3},step))
}
for(const r of rooms){
 const p=spots[r.id],c={...p}
 register(await build(c.x,c.z))
 assert.equal(setDown(c),'here')
 const y=siteAt(c.x,c.z).interior
 assert.ok(Math.abs(c.y-y-1.82)<.01)
 const step=d=>{
  regionalStep(c,c.x+Math.sin(p.yaw)*d,c.z)
  regionalStep(c,c.x,c.z+Math.cos(p.yaw)*d)
 }
 for(let i=0;i<49;i++)step(.15)
 const w=roomView(r,true)
 assert.ok(Math.hypot(w.x-c.x,w.z-c.z)<.01,p.name)
 assert.ok(Math.abs(c.y-y-1.82)<.01)
 for(let i=0;i<45;i++)step(.1)
 if(r.kind==='film')assert.ok(siteAt(c.x,c.z).interior==null,'front door leads to street')
 else assert.ok(Math.hypot(w.x-c.x,w.z-c.z)<1.4,'no walking through railing')
 console.log(p.name,'floor',y,'approach and exit OK')
}
clearRegion()
let posts=0,reply
globalThis.Worker=class{
 postMessage({x,z,id}){
  posts++
  reply=()=>this.onmessage({data:{id,frame:{anchor:{x,z},mesh:[],local:[],tris:1}}})
 }
 terminate(){}
}
async function load(x,n){
 const promise=requestFrame(x,0)
 if(posts===n)reply()
 assert.equal(await promise,true)
 assert.equal(posts,n)
}
await load(128,1);await load(136,1);await load(233,1)
await load(384,2);await load(128,2)
let stale=requestFrame(512,0),late=reply
assert.equal(await requestFrame(128,0),true)
late()
assert.equal(await stale,false)
assert.equal(neighbourhood().anchor.x,128)
clearRegion()
await load(128,4)
