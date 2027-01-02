import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {spots} from '../spots.js?v=26'
import {anaView,anaRoutes,ridePhase,track} from '../orange.js?v=26'
import {orangeRows,eastHeight} from '../eastside.js?v=26'
import {inBounds,MX,east} from '../earth.js?v=26'
import {build} from '../metromesh.js?v=26'
import {register,siteAt,setDown,regionalStep,nextRegion} from '../range.js?v=26'
import {population,movingMesh,exposureSequence} from '../citymotion.js?v=26'
global.fetch=async url=>new Response(await readFile(url))
assert.equal(spots.length,82)
assert.equal(spots.filter(p=>p.alias.includes('迪士尼')).length,11)
assert.equal(east-MX,20480)
assert.ok(inBounds(east-30,0)&&!inBounds(east,0)&&!inBounds(-MX-50,0))
assert.ok(nextRegion({x:42300,z:-24300},{x:42100,z:-24300},65,0).x>42300)
assert.equal(eastHeight(MX,-16344,76),76)
const seam=await build(MX,-16344)
register(seam)
for(const [x,z] of [[32781.25,-16331.75],[32770.75,-16356.25]]){
 const lines=seam.local.filter(r=>r.k===0&&[0,r.p.length-2].some(i=>r.p[i]===x&&r.p[i+1]===z))
 assert.equal(lines.length,2)
 assert.equal(siteAt(x,z).roof,0)
}
const rows=orangeRows(42630,-24440,1950)
assert.ok(rows.length>300)
assert.ok(!rows.some(r=>r.k<=5&&r.l>42000&&r.r<43100&&r.d> -25180&&r.t< -23740))
for(const [id,r] of anaRoutes.entries()){
 let p=anaView(id,0)
 const f=await build(p.x,p.z)
 register(f)
 for(let i=0;i<=1000;i++){
  const q=anaView(id,i/1000)
  assert.ok(Object.values(q).every(Number.isFinite))
  const g=siteAt(q.x,q.z)
  assert.ok(q.y>Math.max(g.roof,g.y)+1.4,r.name+' '+i)
  if(id===2){
   const a=track(2,ridePhase(id,i/1000,1))
   assert.ok(Math.hypot(q.x-a[0],q.y-1.68-a[1],q.z-a[2])>2.7)
  }
 }
 const q=anaView(id,1)
 assert.ok(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<.01)
 const c={...p,metro:true,trip:id,rideFraction:0,bearing:p.yaw,focal:20,light:2}
 assert.ok(population(c,1).some(a=>a.kind==='seat'))
 assert.ok(movingMesh(c,1).verts.every(Number.isFinite))
}
for(const [id,kinds] of [[73,['spark']],[75,['express']],[76,['jets','gondola']],[77,['train']]]){
 const c={...spots[id],metro:true,light:2,t:1}
 register(await build(c.x,c.z));setDown(c)
 for(const k of kinds)assert.ok(population(c,1.4).some(a=>a.kind===k),k)
 const copy=movingMesh(c,1.4).verts.slice()
 assert.deepEqual(copy,movingMesh(c,1.4).verts)
 assert.notDeepEqual(copy,movingMesh(c,2.1).verts)
 assert.equal(exposureSequence(c,1.4,110,true),null)
 assert.ok(exposureSequence(c,1.4,110).frame(1).verts.every(Number.isFinite))
 if(id===73){
  assert.ok(!population({...c,light:0},1.4).some(a=>a.kind==='spark'))
  for(let j=0;j<600;j++)regionalStep(c,c.x,c.z+.2)
  assert.ok(c.z> -24055)
 }
 if(id===76)assert.ok(siteAt(42510,-24885).water)
}
console.log('Anaheim seam, loops, shows, water, castle and moving cameras passed')
