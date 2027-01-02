import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
global.location={search:'?city=hk'}
global.fetch=async url=>new Response(await readFile(url))
const {spots}=await import('../spots.js?v=26')
const {routes,rideView}=await import('../hktrips.js?v=25')
const {build}=await import('../metromesh.js?v=26')
const {register,siteAt,setDown,regionalStep}=await import('../range.js?v=26')
const {exposureSequence,population,movingMesh}=await import('../citymotion.js?v=26')
const {conditions}=await import('../climate.js?v=23')
assert.equal(spots.filter(p=>p.alias.includes('迪士尼')).length,3)
for(const [id,r] of routes.entries()){
 let anchor,low=Infinity,safe=Infinity
 for(let i=0;i<=2000;i++){
  const q=rideView(id,i/2000)
  if(!anchor||Math.max(Math.abs(anchor.x-q.x),Math.abs(anchor.z-q.z))>440){
   const f=await build(q.x,q.z)
   register(f);anchor=f.anchor
  }
  for(const back of r.sea?[false]:[false,true]){
   const p=back?rideView(id,1-i/2000,true):q
   const {y,roof}=siteAt(p.x,p.z)
   low=Math.min(low,p.y-y)
   safe=Math.min(safe,p.y-roof)
   assert.ok([p.x,p.y,p.z,p.yaw,p.pitch].every(Number.isFinite))
  }
  if(i===160){
   const c={...q,metro:true,trip:id,bearing:q.yaw,focal:20,light:2}
   const a=population(c,2,100)
   assert.ok(a.some(o=>o.kind==='rail'))
   assert.ok(movingMesh(c,2,100).verts.every(Number.isFinite))
  }
 }
 console.log(r.name,low,safe)
 assert.ok(low>4&&safe>4)
}
for(const [id,kind] of [[26,'spark'],[27,'float'],[29,'train'],[30,'cabin'],[31,'cabin'],[32,'cabin'],[33,'laser'],[34,'spark']]){
 const c={...spots[id],metro:true,env:conditions({minute:1125,weather:0}),t:1}
 register(await build(c.x,c.z))
 setDown(c)
 const a=population(c,1.4)
 assert.ok(a.some(o=>o.kind===kind),id+' '+kind)
 const frame=movingMesh(c,1.4)
 assert.ok(frame.verts.every(Number.isFinite))
 const copy=frame.verts.slice()
 assert.deepEqual(movingMesh(c,1.4).verts,copy)
 assert.notDeepEqual(movingMesh(c,2.3).verts,copy)
 assert.equal(exposureSequence(c,1.4,110,true),null)
 if(id===26||id===33){
  const seq=exposureSequence(c,1.4,110)
  assert.equal(seq.length,16)
  assert.ok(seq.frame(0).verts.every(Number.isFinite))
  assert.ok(!population(c,26).some(o=>o.kind==='spark'))
  assert.ok(!population({...c,env:conditions({minute:720,weather:0})},1.4).some(o=>o.kind==='spark'||o.kind==='laser'))
 }
 if(id===26){
  for(let j=0;j<610;j++)regionalStep(c,c.x,c.z+.2)
  assert.ok(c.z>spots[id].z+121,'the arch should be walkable')
 }
}
console.log('Hong Kong rides, castle passage, parade, fireworks, light show and pause passed')
