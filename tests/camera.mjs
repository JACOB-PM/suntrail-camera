// Run with node tests/camera.mjs from the checkout.
import assert from 'node:assert/strict'
import {projection,panDelta,angleOfView,lenses,previewSize,homeAngles,zoomOnPoint} from '../camera.js?v=13'
import {lensScale,radius} from '../optics.js?v=13'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,[a,b].join(' != '))
assert.equal(lenses[0],13)
assert.equal(lenses.at(-1),200)
assert.equal(angleOfView(13).toFixed(1),'108.3')
assert.equal(angleOfView(200).toFixed(1),'10.3')
const {sin,cos}=Math
function screen(cam,[x,y,z],w,h){
 x-=cam.x;y-=cam.y;z-=cam.z
 const d=x*sin(cam.yaw)+z*cos(cam.yaw)
 const scale=projection(w,h,cam.focal)/(d*cos(cam.pitch)+y*sin(cam.pitch))
 return [w/2+scale*(x*cos(cam.yaw)-z*sin(cam.yaw)),h/2-scale*(y*cos(cam.pitch)-d*sin(cam.pitch))]
}
for(const [w,h] of [[1363,936],[393,852],[852,393],[375,667],[1920,1080],[2560,1440]]){
 const [yaw,pitch]=homeAngles(w,h)
 const cam={x:0,y:9.3,z:0,yaw,pitch,focal:28,a:5.6,focus:35}
 const tower=[7.38,14.8,35],xy=screen(cam,tower,w,h)
 assert.ok(xy[0]>.59*w&&xy[0]<.74*w&&xy[1]>0&&xy[1]<h)
 for(let mm of [13,24,50,85,135,200,199,13,28]){
  assert.ok(zoomOnPoint(cam,tower,mm))
  cam.focal=mm
  screen(cam,tower,w,h).forEach((a,i)=>near(a,xy[i]))
  for(let rate of [.25,1,1.5]){
   const pan=(s,d,fine=false)=>panDelta(cam,w,h,s,0,d,0,fine,rate)[0]
   assert.ok(Math.abs(pan(0,2,true))<Math.abs(pan(0,2)))
   let sequence=0
   for(let n=0;n<140;n++)sequence+=pan(n,1)
   near(sequence,pan(0,140))
   near(Math.abs(pan(0,10,true))*projection(w,h,mm)*cos(cam.pitch),1.6*rate)
  }
  assert.equal(radius(lensScale(cam,projection(w,h,mm)),1/35,1/35,100),0)
 }
 near(cam.yaw,yaw);near(cam.pitch,pitch)
 assert.ok(Math.max(...previewSize(w,h,true))>=Math.min(1800,Math.max(w,h)))
 assert.ok(Math.max(...previewSize(w,h,true,true))>=Math.max(...previewSize(w,h,true)))
}
console.log('Camera tests passed: projection, zoom anchoring, gesture precision, sharpness and orientation.')
