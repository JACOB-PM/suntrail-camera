// Exercise actual street tiles, rendering, pause and clean static restoration.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
if(!process.argv[2]){
 for(const id of ['hk','sz','metro'])execFileSync(process.execPath,[fileURLToPath(import.meta.url),id],{stdio:'inherit'})
 process.exit(0)
}
const city=process.argv[2]
global.location={search:'?city='+city}
global.fetch=async url=>new Response(await readFile(url))
global.Image=class{width=32;height=16;async decode(){}}
global.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8Array(32*16*4).fill(190)})})})}
const {load,render,view,adoptWorld}=await import('../engine.js?v=23')
const {register,setDown,clearRegion}=await import('../range.js?v=25')
const {build}=await import('../metromesh.js?v=25')
const {spots}=await import('../spots.js?v=25')
const {population,movingMesh,releaseMotion}=await import('../citymotion.js?v=25')
await load()
const routes={hk:[4,5,23,0,11],sz:[60,61,63,0,11],metro:[55,66,68,0,67]}
for(const i of routes[city]){
 const p=spots[i],c={...p,metro:true,city:true,iso:100,a:5.6,focus:15}
 const f=await build(p.x,p.z)
 register(f);adoptWorld(f);setDown(c)
 c.y+=p.h? p.h-1.82:0
 const a=population(c,0)
 assert.ok(a.length<=112)
 if(!p.h&&i!==0)assert.ok(a.some(b=>b.kind==='person'),p.name)
 if(!p.h&&i!==0&&i!==68)assert.ok(a.some(b=>['car','taxi','bus'].includes(b.kind)),p.name)
 if(city==='hk'&&i===0)assert.ok(a.some(b=>b.kind==='ferry'))
 if(i===0)assert.ok(a.some(b=>b.kind==='bird'),p.name)
 const mesh=movingMesh(c,0)
 if(mesh){
  assert.equal(mesh.verts.length,mesh.cols.length*9)
  assert.ok(mesh.verts.every(Number.isFinite))
 }
 assert.deepEqual(a,population(c,0))
 assert.deepEqual(population({...c,metro:false},0),[])
 if(!p.h&&i!==0){
  function frame(time){
   render(372,214,c,0,time==null?null:movingMesh(c,time))
   return view().pix.slice()
  }
  const empty=frame(),first=frame(0),later=frame(.83)
  assert.notDeepEqual(first,empty,p.name+' must be visible')
  assert.notDeepEqual(later,first,p.name+' must move')
  assert.deepEqual(later,frame(.83),'pause at exact shutter time')
  render(372,214,c,0,movingMesh(c,.83),false)
  assert.deepEqual(later,view().pix,'cached depth must match full redraw')
  releaseMotion()
  assert.deepEqual(empty,frame(),'clean static frame')
 }
 console.log(city,p.name,a.length,'actors in view cone')
}
clearRegion();releaseMotion()
