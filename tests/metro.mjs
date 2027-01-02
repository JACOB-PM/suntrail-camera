import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {spots} from '../spots.js?v=26'
import {build} from '../metromesh.js?v=26'
import {register,closestStreet,siteAt,streetIndex} from '../range.js?v=26'
import {projectLL,coordinates,MX,MZ,jsonBin,inBounds} from '../earth.js?v=26'
import {takeOff,navigate,altitude,land,gears} from '../navigation.js?v=26'
global.fetch=async url=>new Response(await readFile(url))
const names=await streetIndex(),search=await jsonBin('search')
assert.ok(search.length>31000&&search.every(([i,x,z])=>names[i]&&Math.abs(x)<MX&&Math.abs(z)<MZ))
assert.ok(names.includes('Sunset Boulevard'))
for(let p of spots){
 const [a,b]=coordinates(p.x,p.z)
 assert.ok(Math.abs(a-p.lat)<1e-7&&Math.abs(b-p.lon)<1e-7)
 assert.ok(inBounds(p.x,p.z))
 const frame=await build(p.x,p.z)
 register(frame)
 assert.ok(frame.tris>1000&&frame.stats.buildings>50&&frame.stats.roads>50)
 assert.ok(frame.mesh.every(m=>m.center.every(Number.isFinite)&&m.verts.length===m.cols.length*9))
 const c={...p,metro:true,city:true}
 if(!p.h){
  const street=closestStreet(p.x,p.z,86)
  if(street&&!p.pinned)Object.assign(c,{x:street.x,z:street.z,yaw:street.yaw})
  assert.notEqual(land(c),'home')
  if(p.pinned){
   assert.ok(Math.hypot(c.x-p.x,c.z-p.z)<.1,p.name)
   if(p.id===31)assert.ok(altitude(c)>7)
   else if([30,32,33].includes(p.id))assert.ok(frame.stats.shops>0)
  }
  assert.ok(navigate(c,0,1,0,.16,0,false)>.3,p.name)
 }
 if(p.id>=34&&p.h){
  takeOff(c,p.h,p.pitch)
  assert.ok(Math.abs(altitude(c)-p.h)<3,p.name+' blocked '+altitude(c))
 }
 if(p.id===34||p.id===35){
  assert.ok(siteAt(3821,-8812).water)
  assert.ok(siteAt(3789,-8496).roof>40)
  assert.equal(siteAt(3813,-8681).roof,0,'open lakeside promenade')
 }
 if(p.id===8){
  assert.ok(siteAt(11015,4760).water)
  assert.ok(!siteAt(11085,4935).water)
 }
 takeOff(c,450)
 const origin={...c}
 for(let i=0;i<gears.length;i++){
  Object.assign(c,origin)
  const x=c.x,z=c.z
  navigate(c,0,1,0,1,i,false)
  assert.ok(Math.abs(Math.hypot(c.x-x,c.z-z)-gears[i].kmh/3.6)<1e-6)
 }
 navigate(c,0,0,1,15,2,false)
 assert.equal(altitude(c),600)
}
for(let x of [-MX+50,MX-50])for(let z of [-MZ+50,MZ-50]){
 const p=projectLL(...coordinates(x,z))
 assert.ok(Math.hypot(p.x-x,p.z-z)<.005)
 register(await build(x,z))
 assert.ok(Number.isFinite(siteAt(x,z).y))
}
console.log('City routes passed',spots.length,'views and',search.length,'indexed street entries')
