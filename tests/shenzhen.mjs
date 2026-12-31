import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
globalThis.location={search:'?city=sz'}
global.fetch=async url=>new Response(await readFile(url))
const {spots}=await import('../spots.js?v=19')
const {build}=await import('../metromesh.js?v=20')
const {register,siteAt,streetIndex,nextRegion,usefulRegion,regionalCeiling}=await import('../range.js?v=20')
const {projectLL,coordinates,MX,MZ,jsonBin,inBounds,binary,decode}=await import('../earth.js?v=14')
const {takeOff,navigate,altitude,land,gears}=await import('../navigation.js?v=20')
assert.equal(gears[6].kmh,900)
assert.equal(regionalCeiling,1200)
assert.equal(MX,53248);assert.equal(MZ,32768)
const names=await streetIndex(),search=await jsonBin('search')
assert.ok(names.includes('华强北路'))
assert.ok(search.length>10000&&search.every(([i,x,z])=>names[i]&&inBounds(x*.999,z*.999)))
assert.ok((await jsonBin('fronts')).some(([name])=>name==='赛格电子市场'))
const {cells,counts}=JSON.parse(await readFile(new URL('../sz/index.json',import.meta.url)))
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
 if(p.id===8)assert.ok(siteAt(c.x,c.z).water)
}
console.log('All',spots.length,'Shenzhen cameras passed')
for(let [lat,lon] of [[22.483,113.966],[22.55911,114.35445],[22.53664,114.050355]]){
 const {x,z}=projectLL(lat,lon)
 register(await build(x,z))
 if(lon===114.050355)assert.ok(siteAt(x,z).roof>590)
 else assert.ok(siteAt(x,z).water)
}
// Cruise and reverse while the worker needs one second per update.
const c={...spots[0],city:true,metro:true,yaw:Math.PI/2}
let frame=await build(c.x,c.z),pending,updates=0
register(frame);takeOff(c,905)
const start=c.x
for(let i=0;i<360;i++){
 const direction=i<195?1:-1,x=c.x
 if(pending&&pending.at===i){
  if(usefulRegion(c,frame.anchor,pending.next.anchor,direction*250,0)){
   frame=pending.next;register(frame);updates++
  }
  pending=null
 }
 navigate(c,0,direction,0,1/20,6,false)
 assert.ok(Math.abs(c.x-x-direction*12.5)<.001,'blocked at frame '+i+' offset '+(c.x-frame.anchor.x))
 const target=nextRegion(c,frame.anchor,direction*250,0)
 if(target&&!pending)pending={at:i+20,next:await build(target.x,target.z)}
}
assert.ok(Math.abs(c.x-start-375)<.001&&updates>8)
console.log('4.5 km at 900 km/h, reverse and delayed loading passed',updates,'updates')
