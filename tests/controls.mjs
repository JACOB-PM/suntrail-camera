// Drive the shipped event handlers, dialogs, map and CPU renderer without a browser.
import assert from 'node:assert/strict'
import {view} from '../engine.js?v=12'
const noop=()=>{}, canvas = new Proxy({
 getImageData:()=>({data:new Uint8Array(256).fill(192)}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),
 createLinearGradient:()=>({addColorStop:noop})
},{get:(target,k)=>target[k]||noop})
let hooks={},elems={},frame,time=0
const elem=id=>elems[id]??={
 id,style:{},dataset:{},classList:{add:k=>elem(id).className=k,remove:noop,toggle:noop,contains:k=>elem(id).className===k},setAttribute:noop,
 addEventListener:(key,fn)=>{elem(id)['on'+key]=fn},getContext:k=>k==='webgl2'?null:canvas,
 setPointerCapture:noop,hasPointerCapture:()=>true,releasePointerCapture:noop,focus:noop,
 getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),
 querySelector:k=>id==="meter"&&k==="b"&&!elem(id).innerHTML?.includes("<b>")?null:elem(id+k),showModal(){this.open=true},close(){this.open=false},
 click(){this.onclick()},animate:noop
}
global.Image=class{width=16;height=4;async decode(){}}
global.location={search:''}
global.window=global
global.addEventListener=(k,fn)=>hooks[k]=fn
global.requestAnimationFrame=fn=>{frame=fn}
global.performance={now:()=>time}
global.innerWidth=256;global.innerHeight=144
global.matchMedia=()=>({matches:false})
global.document={createElement:()=>elem('can'),addEventListener:noop,getElementById:elem,querySelector:elem,
 querySelectorAll:s=>{
  const name=s.match(/^\[data-(\w+)\]$/)?.[1]
  if(!name)return []
  return Array.from((elem('dialog').innerHTML||'').matchAll(new RegExp('data-'+name+'="([^"]+)"','g')),([_,v])=>{
   const e=elem(name+v);e.dataset[name]=v;return e
  })
 }
}
await import('../game.js?v=12')
await new Promise(resolve=>setImmediate(resolve))
const tick=()=>{frame(time+=70);return view().pix.slice()}
const jump=(area,i)=>{elem('location').click();elem('area'+area).click();elem('l'+i).click();assert.equal(elem('dialog').open,false);return tick()}
const down=id=>({button:0,pointerId:id,pointerType:'touch',clientX:50,clientY:8,preventDefault:noop})
const key=(k,repeat=false)=>hooks.keydown({code:'Key'+k.toUpperCase(),key:k,repeat,target:{tagName:'MAIN'},preventDefault:noop})
const up=k=>hooks.keyup({code:'Key'+k.toUpperCase(),key:k})
const stick=elem('joystick')
tick()
stick.onpointerdown(down(1)) // user opens scene picker with second finger, first release is missed
const coast=jump('bay',0)
stick.onpointerdown(down(2))
assert.ok(elem('stick').style.transform.includes('translate'),'fresh touch ignored after interrupted scene change')
const moved=tick()
assert.ok(moved.some((p,i)=>p!==coast[i]),'new touch should move camera on coast')
stick.onpointerup({...down(2),type:'pointerup'})
key('w')
const city=jump('la',0)
key('w',true) // holding W across the map dialog
assert.ok(tick().some((p,i)=>p!==city[i]),'held W should resume on keyboard repeat')
up('w')
const still=tick()
assert.ok(tick().every((p,i)=>p===still[i]),'release should stop movement')
console.log('Scene switch with interrupted joystick, held key, release and render passed')
key('3');key('f')
assert.equal(elem('gearName').textContent,'汽车')
assert.equal(elem('airControls').hidden,false)
assert.equal(elem('altitude').textContent,'14.0 m')
elem('rise').onpointerdown(down(3))
elem('rise').onpointerup({...down(3),type:'pointerup'})
tick()
assert.ok(parseFloat(elem('altitude').textContent)>14)
elem('nadir').click()
assert.equal(elem('tiltLabel').textContent,'复位')
elem('location').click();elem('areabay').click();elem('air0').click()
tick()
assert.equal(elem('place').textContent,'灯塔与海')
assert.equal(elem('gearName').textContent,'汽车')
assert.equal(elem('altitude').textContent,'24.0 m')
elem('lowerDrone').onpointerdown(down(4))
jump('la',5)
assert.equal(elem('airControls').hidden,true)
elem('drone').click()
tick()
assert.equal(elem('altitude').textContent,'14.0 m')
elem('drone').click()
assert.equal(elem('airControls').hidden,true)
console.log('Speed shortcuts, lift taps, nadir, airborne jump, interrupted descent, re-entry and landing passed')
for(const [i,name,kmh] of [['4','城际',160],['5','高铁',350],['6','直升机',600],['7','客机',900]]){
 key(i);up(i)
 assert.equal(elem('gearName').textContent,name)
 assert.equal(elem('gearRate').textContent,kmh+' km/h')
 assert.ok(elem('airControls').hidden,'speed only, no automatic takeoff')
}
elem('speed').click()
assert.equal(elem('gearName').textContent,'步行')
elem('speedSelect').click()
assert.ok(elem('dialog').open)
elem('gear4').click()
assert.equal(elem('gearName').textContent,'高铁')
assert.equal(elem('dialog').open,false)
elem('speedSelect').click();key('6');up('6')
assert.equal(elem('dialog').open,false)
assert.equal(elem('gearName').textContent,'直升机')
const flight=tick()
stick.onpointerdown(down(10))
assert.ok(tick().some((v,i)=>v!==flight[i]))
stick.onpointerup({...down(10),type:'pointerup'})
const parked=tick()
assert.ok(tick().every((v,i)=>v===parked[i]))
jump('bay',0)
assert.equal(elem('gearName').textContent,'直升机')
key('f');assert.equal(elem('airControls').hidden,false)
key('1');assert.equal(elem('gearName').textContent,'步行')
console.log('All seven gear shortcuts, cycling, picker, touch braking, scene retention and flight passed')
