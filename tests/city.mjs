// Projection and gameplay regression tests. A neutral sky is sufficient for
// visibility and collision checks and does not need a browser or network.
import assert from 'node:assert/strict'
import {cityNames,cityLessons,vantage,locations,gradeCity} from '../route.js?v=11'
import {createCity,moveCity,cityGround} from '../losangeles.js?v=11'
import {clearWorld,load,project,pick,render,view} from '../engine.js?v=11'
import {create as coast} from '../coast.js?v=11'
import {airliner,jet} from '../airliner.js?v=11'
import {zoomOnPoint} from '../camera.js?v=11'
global.Image=class{width=16;height=4;async decode(){}}
global.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8Array(256).fill(192)})})})}
await load()
const a=createCity()
assert.equal(locations.length,20)
assert.equal(cityNames.length,cityLessons.length)
const canvas=new Proxy({},{get:(g,k)=>g[k]||(()=>{})})
for(let [w,h] of [[768,480],[320,694],[784,346]]){
 for(let i=0;i<locations.length;i++){
  const c={...vantage(i,w,h),a:5.6,focus:35,iso:100,t:500}
  const point=(...p)=>{
   let [u,v,d]=project(...p)
   return {x:u/w,y:v/h,d,in:d>0&&u>w*.018&&v>h*.018&&u<w*.982&&v<h*.982&&pick(u/w,v/h)>d*.8}
  }
  let next={...c}
  moveCity(next,.093,.09)
  assert.notEqual(next.x,c.x);assert.notEqual(next.z,c.z)
  if(i===2)c.a=8
  if(i===3){zoomOnPoint(c,[10,71,175],50);c.focal=50}
  if(i===7&&w>h)c.yaw+=.087
  if(i===9){c.focus=4;c.a=2.8}
  if(i===11)c.t=1000
  render(w,h,c,0)
  if(i===11){airliner(canvas,c,1.3);assert.ok(jet)}
  const result=gradeCity(c,i,point,(...args)=>args,[4.4,2.7,-12.8],i===10?-.66:0)
  assert.ok(result[0],[w,i,cityNames[i],result[2]].join(' '))
  assert.ok(view().depth.every(Number.isFinite))
 }
}
console.log('20 city lessons passed across 3 aspect ratios')
const probe={x:-54,z:-87}
for(let i=0;i<180;i++)moveCity(probe,0,-.29)
assert.ok(probe.z< -135)
for(let i=0;i<55;i++)moveCity(probe,1,0)
assert.ok(probe.x< -48)
clearWorld();coast()
render(480,320,{city:false,x:0,y:9.31,z:0,yaw:0,pitch:0,focal:28,light:0},0)
assert.ok(pick(.665,.42)<45)
clearWorld();assert.equal(a,createCity())
console.log('Pier continuity, boundary and round trip via coast passed')
