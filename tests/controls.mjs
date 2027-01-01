// Drive the shipped event handlers, dialogs, map and CPU renderer without a browser.
import assert from 'node:assert/strict'
import {view} from '../engine.js?v=22'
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
const desktop={matches:false,addEventListener(k,fn){this.change=fn}}
global.matchMedia=()=>desktop
const memory=new Map()
global.localStorage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)}
const docEvents={}
global.document={createElement:()=>elem('can'),addEventListener:(type,fn)=>docEvents[type]=fn,getElementById:elem,querySelector:elem,
 querySelectorAll:s=>{
  const name=s.match(/^\[data-(\w+)\]$/)?.[1]
  if(!name)return []
  const scope=name==='bind'?'keyRows':name==='section'?'bindTabs':'dialog'
  return Array.from((elem(scope).innerHTML||'').matchAll(new RegExp('data-'+name+'="([^"]+)"','g')),([_,v])=>{
   const e=elem(name+v);e.dataset[name]=v;return e
  })
 }
}
await import('../game.js?v=22')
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

// Exercise the live editor, HUD and real key dispatch. The default simulated
// touch device has no keycaps, then a desktop input device becomes available.
assert.equal(elem('keyHints').hidden,true)
assert.equal(elem('shoot').dataset.hint,'')
desktop.matches=true;desktop.change()
assert.equal(elem('keyHints').hidden,false)
assert.equal(elem('shoot').dataset.hint,'空格')
assert.equal(elem('drone').dataset.hint,'F')
elem('keyHints').click()
assert.equal(elem('drone').dataset.hint,'')
key('f');assert.equal(elem('airControls').hidden,true,'hiding cues should not disable shortcuts')
elem('settings').click();elem('showKeys').click();elem('editKeys').click()
const choose=id=>elem('bind'+id).click()
choose('drone');key('w')
assert.ok(elem('bindStatus').innerHTML.includes('交换键位'))
elem('cancelBind').click()
assert.equal(elem('drone').dataset.hint,'F')
choose('drone');key('x')
assert.equal(elem('drone').dataset.hint,'X')
choose('forward');key('s');elem('acceptBind').click()
assert.equal(elem('forwardCap').textContent,'S')
assert.equal(elem('backCap').textContent,'W')
elem('section2').click();choose('gear6');key('y')
elem('section1').click();choose('gridToggle');key('b')
elem('keysDone').click();elem('close').click()
key('f');assert.equal(elem('airControls').hidden,true)
key('x');assert.equal(elem('airControls').hidden,false)
key('7');assert.equal(elem('gearName').textContent,'步行')
elem('speedSelect').click()
assert.ok(elem('dialog').innerHTML.includes('<kbd>Y</kbd>'))
key('y')
assert.equal(elem('gearName').textContent,'客机')
assert.equal(elem('gearControl').dataset.hint,'Y')
assert.equal(elem('dialog').open,false)
const before=elem('grid').hidden
key('g');assert.equal(elem('grid').hidden,before)
for(const event of [{ctrlKey:true},{metaKey:true},{altKey:true},{isComposing:true},{target:{tagName:'INPUT'}}]){
 hooks.keydown({key:'b',code:'KeyB',target:{tagName:'MAIN'},preventDefault:noop,...event})
 assert.equal(elem('grid').hidden,before)
}
key('b');assert.equal(elem('grid').hidden,!before)
elem('settings').click();elem('editKeys').click();choose('drone')
hooks.keydown({key:'Escape',code:'Escape',preventDefault:noop})
key('j')
assert.equal(elem('drone').dataset.hint,'X')
elem('resetKeys').click();elem('acceptBind').click();elem('keysDone').click();elem('close').click()
assert.equal(elem('gridToggle').dataset.hint,'G')
assert.equal(elem('forwardCap').textContent,'W')
assert.equal(elem('gearControl').dataset.hint,'1–7')
key('f');assert.equal(elem('airControls').hidden,true)
desktop.matches=false;desktop.change()
assert.equal(elem('keyHints').hidden,true)
assert.equal(elem('gridToggle').dataset.hint,'')
console.log('Desktop toggle, edit, conflict, cancel, swap, speed menu, shortcut dispatch, text input and reset passed')

const field=elem('field')
const lock=target=>{document.pointerLockElement=target;docEvents.pointerlockchange()}
document.exitPointerLock=()=>lock(null)
field.requestPointerLock=()=>lock(field)
const toggleMouse=(repeat=false,target={tagName:'MAIN'})=>hooks.keydown({key:'`',code:'Backquote',target,repeat,preventDefault:noop})
assert.equal(elem('mouseLook').hidden,true)
toggleMouse()
assert.ok(!document.pointerLockElement)
desktop.matches=true;desktop.change()
assert.equal(elem('mouseLook').dataset.hint,'~')
toggleMouse(false,{tagName:'INPUT'})
assert.ok(!document.pointerLockElement)
toggleMouse();toggleMouse(true)
assert.equal(document.pointerLockElement,field)
assert.equal(elem('lookLabel').textContent,'显示光标')
tick()
const az=()=>Math.atan2(view().sw,view().cw),yaw0=az()
docEvents.mousemove({movementX:7,movementY:0})
tick()
assert.ok(az()>yaw0,'mouse should turn right without holding the button')
const yaw1=az()
field.onmousedown({button:0,preventDefault:noop})
assert.ok(elem('focusText').textContent)
toggleMouse()
assert.equal(document.pointerLockElement,null)
docEvents.mousemove({movementX:-11,movementY:0})
tick()
assert.ok(Math.abs(az()-yaw1)<1e-7)
field.onpointerdown(down(16))
field.onpointermove({...down(16),clientX:80})
field.onpointerup({...down(16),clientX:80,type:'pointerup'})
tick()
assert.ok(az()<yaw1,'drag still works after leaving pointer lock')
toggleMouse();key('f')
assert.equal(document.pointerLockElement,field,'switching to flight must keep mouse look')
elem('settings').click()
assert.equal(document.pointerLockElement,null)
toggleMouse();assert.equal(document.pointerLockElement,null)
elem('editKeys').click();choose('mouseLook');key('x')
elem('keysDone').click();elem('close').click()
assert.equal(elem('mouseLook').dataset.hint,'X')
toggleMouse();assert.equal(document.pointerLockElement,null)
key('x');assert.equal(document.pointerLockElement,field)
hooks.blur();assert.equal(document.pointerLockElement,null)
elem('mouseLook').click();assert.equal(document.pointerLockElement,field)
desktop.matches=false;desktop.change()
assert.equal(document.pointerLockElement,null)
assert.equal(elem('mouseLook').hidden,true)
console.log('PC free look, remapping, flight, focus, drag, input, dialog, blur and touch mode passed')

desktop.matches=true;desktop.change()
field.requestPointerLock=()=>{throw Error('no pointer lock')}
key('x')
assert.equal(elem('lookLabel').textContent,'显示光标')
assert.equal(document.pointerLockElement,null)
tick()
const boundedStart=az()
docEvents.mousemove({clientX:12,clientY:10})
docEvents.mousemove({clientX:16,clientY:10})
tick()
assert.ok(az()>boundedStart)
key('x')
assert.equal(elem('lookLabel').textContent,'自由视角')
key('x')
field.onmouseleave()
assert.equal(elem('lookLabel').textContent,'自由视角')
console.log('In-window fallback, motion, shortcut and cursor release passed')
