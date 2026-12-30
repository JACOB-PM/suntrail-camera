import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {studio} from '../architecture.js?v=13'
import {szMalls,laMalls} from '../malls.js?v=13'
import {clearWorld,visitScene} from '../engine.js?v=13'
import {labels,atlasW,atlasH,tile} from '../panels.js?v=13'
assert.equal(labels.length,88)
const tex=await readFile(new URL('../retail.webp',import.meta.url))
assert.equal(tex.toString('ascii',8,12),'WEBP')
for(const row of [...szMalls,...laMalls]){
 const [x,z]=row,local=[]
 clearWorld({x,z})
 studio(row,()=>15,80,local)
 assert.ok(local.some(p=>p.roof>15),'site must have solid walls')
 const pairs=[new Map(),new Map()]
 visitScene(({verts,cols})=>{
  assert.ok(verts.every(Number.isFinite))
  for(const col of cols){
   const k=col>>>24
   if(k!==64&&k!==65)continue
   const id=col&255,[u,v,w,h]=tile(id)
   assert.ok(id<104&&u+w<=atlasW&&v+h<=atlasH)
   const m=pairs[k-64]
   m.set(id,(m.get(id)||0)+1)
  }
 })
 assert.ok(pairs[0].size>=2,'missing storefronts')
 assert.deepEqual(pairs[0],pairs[1])
}
console.log('Matched artwork, finite geometry and solid building footprints at',szMalls.length+laMalls.length,'shopping sites')
