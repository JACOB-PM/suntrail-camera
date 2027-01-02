// Exercise the actual worker entry rather than just the geometry builder.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
if(!process.argv[2]){
 for(const region of ['sz','metro','hk'])execFileSync(process.execPath,[fileURLToPath(import.meta.url),region],{stdio:'inherit'})
 process.exit(0)
}
const sz=process.argv[2]==='sz'
globalThis.location={search:'?city='+process.argv[2]}
const requests=new Map()
global.fetch=async url=>{
 const file=url.pathname.split('/').at(-1)
 requests.set(file,(requests.get(file)??0)+1)
 return new Response(await readFile(url))
}
let delivered
global.self={postMessage(msg){delivered=msg}}
await import('../metro-worker.js?v=26')
await self.onmessage({data:{warm:true}})
await self.onmessage({data:{id:3,x:sz?-14024:process.argv[2]==='hk'?4537:12655,z:sz?-9245:process.argv[2]==='hk'?-7435:1541}})
assert.equal(delivered.error,undefined)
assert.equal(delivered.id,3)
assert.ok(delivered.frame.tris>100000)
for(const key of ['dem.bin','land.bin','grades.bin','towers.bin','index.json'])assert.equal(requests.get(key),1,key)
console.log(process.argv[2],delivered.frame.tris,'triangles, one request per shared data file')
const {requestFrame,clearRegion}=await import('../range.js?v=26')
let timer,terminated=false,w
globalThis.Worker=class{
 constructor(){w=this}
 terminate(){terminated=true}
 postMessage(){}
}
const original=global.setTimeout
try{
 global.setTimeout=(f,ms)=>{assert.equal(ms,35000);timer=f}
 const stalled=requestFrame(0,0)
 timer()
 await assert.rejects(stalled,/超时/)
 assert.ok(terminated)
 const next=requestFrame(128,128)
 w.onmessage({data:{id:2,frame:{mesh:[],local:[],anchor:{x:128,z:128},tris:0}}})
 assert.equal(await next,true)
}finally{global.setTimeout=original;clearRegion()}
