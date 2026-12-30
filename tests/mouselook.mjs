import assert from 'node:assert/strict'
import {createMouseLook,mouseDelta} from '../mouselook.js?v=17'
function pan(dx,dy,{mm=35,rate=1,precision=false}={}){
 return mouseDelta({focal:mm,pitch:0},1440,900,dx,dy,precision,rate)
}
const [yaw,pitch]=pan(100,100)
assert.ok(yaw>0&&pitch<0)
assert.ok(Math.abs(pan(1,1)[0]*100-yaw)<1e-9)
assert.ok(Math.abs(pan(100,100,{precision:true})[0]-.16*yaw)<1e-9)
assert.ok(Math.abs(pan(100,100,{rate:.5})[0]-.5*yaw)<1e-9)
assert.ok(pan(1,0,{mm:200})[0]<pan(1,0,{mm:13})[0])
assert.ok(mouseDelta({focal:13,pitch:-Math.PI/2},1280,720,1,2,false,1).every(Number.isFinite))
const doc=new EventTarget(),field=new EventTarget()
const send=(target,kind,data)=>target.dispatchEvent(Object.assign(new Event(kind,{cancelable:true}),data))
const lock=el=>{doc.pointerLockElement=el;send(doc,'pointerlockchange')}
let enabled=true,focused=0,turns=[],state=[]
const look=createMouseLook(field,{
 available:()=>enabled,prepare:()=>{},changed:on=>state.push(on),
 turn:(...d)=>turns.push(d),focus:()=>focused++
},doc)
look.toggle()
assert.ok(look.active())
send(doc,'mousemove',{clientX:10,clientY:30})
send(doc,'mousemove',{clientX:45,clientY:12})
assert.deepEqual(turns.pop(),[35,-18])
send(field,'mouseleave')
assert.ok(!look.active())
assert.deepEqual(state,[true,false])
state.length=0
doc.exitPointerLock=()=>lock(null)
field.requestPointerLock=()=>{}
look.toggle()
assert.equal(look.active(),false)
look.release()
lock(field) // user opened a menu while acquisition was still pending
assert.equal(doc.pointerLockElement,null)
assert.deepEqual(state,[])
look.toggle()
lock(field)
assert.ok(look.active())
send(doc,'mousemove',{movementX:22,movementY:-12})
send(doc,'mousemove',{movementX:NaN,movementY:-12})
send(field,'mousedown',{button:0})
send(field,'mousedown',{button:1})
assert.equal(focused,1)
lock(null) // native Esc, no keydown
send(doc,'mousemove',{movementX:19,movementY:23})
assert.deepEqual(turns,[[22,-12]])
assert.deepEqual(state,[true,false])
field.requestPointerLock=()=>Promise.reject(new Error('blocked'))
look.toggle()
await Promise.resolve()
send(doc,'pointerlockerror')
assert.ok(look.active())
assert.ok(!look.locked())
look.toggle()
assert.ok(!look.active())
field.requestPointerLock=()=>{throw Error('restricted')}
look.toggle()
assert.ok(look.active())
look.release()
assert.ok(!look.active())
state.length=0
field.requestPointerLock=()=>lock(field)
enabled=false
look.toggle()
assert.ok(!look.active())
enabled=true
look.toggle()
assert.ok(look.active())
look.toggle()
assert.ok(!look.active())
assert.deepEqual(state,[true,false])
console.log('Mouse orientation, scaling, precision, locking, escape, cancellation, focus, denial and recovery passed')
