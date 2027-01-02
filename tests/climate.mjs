// Exercise the clock, weather and shutter on the same scene used in the browser.
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {advance,caption,conditions,hhmm,validSky,rainfall,reference,presets} from '../climate.js?v=23'
for(const rate of [4,12,30]){
 const s=validSky({minute:1438,rate})
 advance(s,rate*60+rate/8)
 assert.equal(hhmm(s.minute),'00:01')
}
const still=validSky({minute:370,weather:-4,rate:9})
advance(still,240)
assert.equal(hhmm(still.minute),'06:10')
assert.equal(still.weather,0)
assert.deepEqual(presets.map(minute=>conditions({minute,weather:0}).light),[0,1,2])
const night=conditions({minute:1320,weather:3})
const noon=conditions(validSky())
assert.ok(night.lamp>.9&&night.wet>.5&&night.rain>0)
assert.equal(noon.lamp,0)
assert.equal(reference({metro:false,light:0,env:night}),15680)
assert.equal(caption({metro:true,env:night}),'22:00 · 小雨')
assert.ok(noon.brightness>night.brightness*500)
assert.equal(conditions({minute:720,weather:4},5,true).flash,0)
for(let t=0;t<=560;t++){
 const e=conditions({minute:t*1440/560,weather:6},t)
 assert.ok(e.brightness>0&&Math.abs(e.day+e.gold+e.blue-1)<1e-7)
 assert.ok(e.wet>=0&&e.wet<=1)
 if(t===140)assert.equal(e.label,'小雨')
 if(t===280)assert.ok(e.wet&&e.rain===0)
}
let strokes=0
const noop=()=>{},pen={save:noop,restore:noop,beginPath:noop,stroke:noop,moveTo:noop,lineTo(){strokes++}}
rainfall(pen,320,240,{env:night,t:1,yaw:0,sheltered:true},3,true,false)
assert.equal(strokes,0)
rainfall(pen,320,240,{env:night,t:1,yaw:0},3,true,false)
assert.ok(strokes>100)
global.location={search:'?city=hk'}
global.fetch=async url=>new Response(await readFile(url))
global.Image=class{width=32;height=16;async decode(){}}
global.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8Array(32*16*4).fill(190)})})})}
const {load,render,view,adoptWorld}=await import('../engine.js?v=23')
const {register,setDown}=await import('../range.js?v=26')
const {build}=await import('../metromesh.js?v=26')
const {spots}=await import('../spots.js?v=26')
const {exposureSequence,movingMesh}=await import('../citymotion.js?v=26')
await load()
const c={...spots[5],metro:true,city:true,iso:100,a:4,t:1,focus:35,env:night,light:2}
const f=await build(c.x,c.z)
register(f);adoptWorld(f);setDown(c)
assert.equal(exposureSequence(c,0,57,true),null)
assert.equal(exposureSequence({...c,t:125},0,57),null)
const short=exposureSequence({...c,t:30},0,57)
assert.equal(short.trails,0)
const seq=exposureSequence(c,0,57)
assert.ok(seq.trails>0&&seq.length>short.length)
function frame(mesh,env=night){
 render(372,214,{...c,env,light:env.light},0,mesh,true,true)
 return view().pix.slice()
}
const first=frame(movingMesh(c,0))
assert.notDeepEqual(first,frame(movingMesh(c,0),noon))
assert.deepEqual(first,frame(movingMesh(c,0)))
const start=frame(seq.frame(0))
assert.notDeepEqual(first,start)
assert.notDeepEqual(start,frame(seq.frame(seq.length-1)))
assert.deepEqual(start,frame(seq.frame(0)))
assert.notDeepEqual(frame(null),frame(null,{...night,key:'dry',wet:0}))
console.log('Hong Kong sunset, night lighting, rain, reflections and sampled shutter passed')
// Compare the actual software accumulation with a single-frame exposure.
global.innerWidth=128;global.innerHeight=72
let result
const canvas=()=>({getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(img){result=img.data.slice()}})})
document.querySelector=canvas;document.createElement=canvas
const {longExposure}=await import('../lens.js?v=23')
longExposure(c,seq)
const final=result
assert.equal(final.length,384*216*4)
longExposure(c,{length:1,frame:()=>movingMesh(c,0)})
const delta=final.reduce((n,v,i)=>n+(Math.abs(v-result[i])>10),0)
assert.ok(delta>100&&delta<final.length*.5)
assert.ok(final.every((v,i)=>i%4!==3||v===255))
