import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {build} from '../metromesh.js?v=21'
import {register,nextRegion,usefulRegion,siteAt} from '../range.js?v=21'
import {gears,driveInput,navigate,takeOff,altitude} from '../navigation.js?v=21'
import {spots} from '../spots.js?v=21'
global.fetch=async url=>new Response(await readFile(url))
assert.deepEqual(gears.map(g=>g.kmh),[9,32,80,160,350,600,900])
const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' vs '+b)
for(const i of [3,4,5,6]){
 const {ramp,kmh}=gears[i]
 for(const hz of [1,2,10,24,60,120]){
  let distance=0
  for(let j=0;j<2*hz;j++){
   const input=driveInput(1,1,i,j/hz,1/hz)
   distance+=Math.hypot(...input)*kmh/3.6/hz
  }
  close(distance,(2-ramp/2)*kmh/3.6)
 }
 assert.ok(driveInput(0,1,i,0,.064)[1]*kmh/3.6*.064<1)
 close(driveInput(1,0,i,.6,.01)[0],1)
 close(driveInput(0,0,i,.6,.01)[0],0)
 assert.ok(driveInput(.1,0,i,.6,.01)[0]<.04)
}
let c={...spots[0],metro:true,city:true,yaw:Math.PI/2}
let frame=await build(c.x,c.z)
register(frame);takeOff(c,510)
let start=c.x,transitions=0,pending
// Simulate a one-second worker delay, with live road/elevation buffers.
// Reverse while the worker is ahead of the camera.
for(let i=0;i<360;i++){
 const forward=i<195?1:-1,x=c.x
 if(pending&&i===pending.at){
  if(usefulRegion(c,frame.anchor,pending.next.anchor,forward*600/3.6,0)){
   frame=pending.next;register(frame);transitions++
  }
  pending=null
 }
 navigate(c,0,forward,0,1/20,5,false)
 close(c.x-x,forward*600/72)
 assert.ok(altitude(c)>300&&Number.isFinite(siteAt(c.x,c.z).y))
 const target=nextRegion(c,frame.anchor,(c.x-x)*20,0)
 if(target&&!pending)pending={at:i+20,next:await build(target.x,target.z)}
}
close(c.x-start,250)
assert.ok(transitions>6)
console.log('3 km at 600 km/h with reversal, delayed tiles,',transitions,'region updates, launch distance and fine joystick control passed')
// Thin walls should stop a high-speed user even on a long frame.
const dem={x:-32,z:-32,w:4,h:4,y:new Int16Array(16).fill(40)}
const wall={k:16,l:6,r:6.4,d:-5,t:5,p:[6,-5,6.4,-5,6.4,5,6,5],roof:50}
register({dem,anchor:{x:0,z:0},local:[wall]})
for(const flying of [false,true]){
 const cam={...c,x:0,z:0,y:flying?30:11.82,flying}
 navigate(cam,0,1,0,1,6,false)
 assert.ok(cam.x<6&&cam.x>5.7)
}
