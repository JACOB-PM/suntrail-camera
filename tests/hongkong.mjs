import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
globalThis.location={search:'?city=hk'}
global.fetch=async url=>new Response(await readFile(url))
const {spots}=await import('../spots.js?v=21')
const {build}=await import('../metromesh.js?v=22')
const {register,siteAt,streetIndex,regionalCeiling}=await import('../range.js?v=22')
const {projectLL,coordinates,MX,MZ,jsonBin,inBounds,binary,decode}=await import('../earth.js?v=21')
const {takeOff,navigate,altitude,land,gears}=await import('../navigation.js?v=22')
assert.equal(gears[6].kmh,900)
assert.equal(regionalCeiling,1200)
assert.equal(MX,32768);assert.equal(MZ,24576)
const names=await streetIndex(),search=await jsonBin('search')
assert.equal(spots.length,26)
assert.equal(spots[0].name,'尖沙咀 · 星光大道')
assert.ok(search.length>=30&&search.every(([i,x,z])=>names[i]&&inBounds(x*.999,z*.999)))
const {cells,counts}=JSON.parse(await readFile(new URL('../hk/index.json',import.meta.url)))
let rows=0
for(let id of cells)rows+=decode(await binary(id),id).length
assert.equal(rows,Object.values(counts).reduce((a,b)=>a+b))
console.log('Verified',cells.length,'cells and',rows,'features')
for(const p of spots){
 const [a,b]=coordinates(p.x,p.z)
 assert.ok(inBounds(p.x,p.z)&&Math.abs(a-p.lat)<1e-7&&Math.abs(b-p.lon)<1e-7)
 const frame=await build(p.x,p.z)
 register(frame)
 assert.ok(frame.tris>1000&&frame.mesh.every(m=>m.center.every(Number.isFinite)&&m.verts.length===m.cols.length*9))
 const c={...p,city:true,metro:true}
 if(p.h){
  takeOff(c,p.h,p.pitch)
  assert.ok(Math.abs(altitude(c)-p.h)<3,p.name+' blocked '+altitude(c))
 }else{
  assert.notEqual(land(c),'home',p.name)
  assert.ok(Math.hypot(c.x-p.x,c.z-p.z)<.5,p.name)
  assert.ok(navigate(c,0,1,0,.16,0,false)>.29,p.name)
 }
 if(p.id===22)assert.ok(Math.abs(c.y-4.55)<.1)
}
console.log('All',spots.length,'Hong Kong cameras passed')

for(const [lat,lon] of [[22.285,114.159],[22.3049,114.1602]]){
 const {x,z}=projectLL(lat,lon)
 register(await build(x,z))
 assert.ok(siteAt(x,z).roof>400)
}
