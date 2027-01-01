import assert from 'node:assert/strict'
import {vantage,cityNames} from '../route.js?v=22'
import {createCity,cityFits,cityGround} from '../losangeles.js?v=22'
import {create,ground,edge} from '../coast.js?v=22'
import {clearWorld,render,view,load} from '../engine.js?v=22'
import {navigate,land,takeOff,altitude,ceiling,gears} from '../navigation.js?v=22'
import {airViews} from '../aerial.js?v=14'
import {roof} from '../airspace.js?v=14'
global.Image=class{width=16;height=4;async decode(){}}
global.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8Array(256).fill(192)})})})}
await load()
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' vs '+b)
const coastShots=[[0,0,0],[-1.72,1.6,-.218],[.36,1.05,.235],[4.4,20,.18]]
for(const city of [true,false,true]){
 clearWorld()
 if(city)createCity();else create()
 const stations=city?cityNames.map((_,i)=>vantage(i,1440,900)):coastShots.map(([x,z,yaw])=>({city,x,z,yaw,y:ground(x,z)+1.66,pitch:-.1}))
 for(const start of stations){
  for(let [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
   const c={...start}
   assert.ok(navigate(c,dx,dz,0,.048,0,false)>.04,JSON.stringify({start,dx,dz}))
  }
  let c={...start}
  takeOff(c);near(altitude(c),14)
  navigate(c,0,0,1,1,1,false);near(altitude(c),23)
  navigate(c,0,0,-1,.5,1,false);near(altitude(c),18.5)
  assert.equal(navigate(c,0,0,0,.25,0,false),0)
  navigate(c,0,0,1,30,2,false);near(altitude(c),ceiling)
  navigate(c,0,0,-1,30,2,false);assert.ok(c.y>=roof(c.x,c.z)+.8)
  assert.equal(land(c),'here');near(c.y,start.y)
 }
 for(const v of airViews(city)){
  const c={...v,city,a:5.6,iso:100,t:500,focus:35}
  takeOff(c,v.height,v.pitch);near(altitude(c),v.height)
  render(336,224,c,0)
  const {depth}=view()
  assert.ok(depth.every(Number.isFinite))
  assert.ok(depth.some(d=>d>1/155))
  assert.notEqual(land(c),'home')
  if(city)assert.ok(cityFits(c.x,c.z))
  else assert.ok(c.x>edge(c.z))
 }
 if(city){
  for(let i=0;i<3;i++){
   const c={...stations[0]};near(navigate(c,0,1,0,1,i,false),gears[i].kmh/3.6)
   const d={...stations[0]};takeOff(d,98)
   near(navigate(d,1,1,0,1,i,false),gears[i].kmh/3.6)
   near(navigate(d,1,0,0,1,i,true),1.25)
  }
  let c={...stations[0],x:10,z:164,y:3.66,yaw:0}
  assert.ok(roof(10,175)>70)
  navigate(c,0,1,0,1,2,false);assert.ok(c.z<168,'ground collision')
  c.z=161;takeOff(c);navigate(c,0,1,0,1,2,false)
  assert.ok(c.z<168,'low flight stopped by tower')
  navigate(c,0,0,1,5,2,false);navigate(c,0,1,0,.45,2,false)
  assert.ok(c.z>170,'climbed over tower')
  assert.equal(land(c),'near');assert.ok(cityFits(c.x,c.z))
  near(c.y,cityGround(c.x,c.z)+1.66)
  const sea={city,x:56,z:-206,pitch:0};takeOff(sea)
  assert.equal(land(sea),'near');assert.ok(cityFits(sea.x,sea.z))
 }else{
  let c={city,x:-34,z:33,pitch:0};takeOff(c);assert.equal(land(c),'near')
  assert.ok(c.x>edge(c.z))
  assert.ok(roof(7.38,35)>18)
  near(roof(10,175),0)
 }
}
console.log('All 24 ground spots and 5 aerial presets, speed, takeoff, ceiling, occlusion, landing and round trip passed')
