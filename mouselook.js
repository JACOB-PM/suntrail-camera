import {projection} from './camera.js?v=14'

// Pointer lock reports relative movement. Keep the scale linear so the same
// motion turns by the same angle regardless of event coalescing or DPI.
export function mouseDelta(cam,w,h,dx,dy,precision,rate){
 const scale=rate*(precision ? .16 : 1)/projection(w,h,cam.focal)
 return [dx*scale/Math.max(.6,Math.cos(cam.pitch)),-dy*scale]
}

// The browser owns the lock. Neither a button press nor a resolved request
// alone implies that the cursor is hidden. Escape can release it at any time.
export function createMouseLook(field,{available,prepare,changed,failed,turn,focus},doc=document){
 let wanted=false,reported=false,attempt=0
 const locked=()=>doc.pointerLockElement===field
 const active=()=>wanted&&locked()&&available()
 function report(on){
  if(reported===on)return
  reported=on
  changed(on)
 }
 function release(){
  wanted=false
  attempt++
  if(locked())doc.exitPointerLock()
  report(false)
 }
 function denied(id){
  if(id!==attempt||!wanted||locked())return
  wanted=false
  report(false)
  failed()
 }
 function toggle(){
  if(wanted||locked()){release();return}
  if(!available())return
  if(!field.requestPointerLock||!doc.exitPointerLock){failed();return}
  prepare()
  wanted=true
  const id=++attempt
  try{
   // Both event-only implementations and Promise-returning browsers.
   const request=field.requestPointerLock()
   request?.catch(()=>denied(id))
  }catch{denied(id)}
 }
 doc.addEventListener('pointerlockchange',()=>{
  if(locked()){
   if(!wanted||!available()){release();return}
   report(true)
  }else if(reported){
   wanted=false
   report(false)
  }
 })
 doc.addEventListener('pointerlockerror',()=>denied(attempt))
 doc.addEventListener('mousemove',e=>{
  if(!active())return
  const x=e.movementX,y=e.movementY
  if(Number.isFinite(x)&&Number.isFinite(y)&&(x||y))turn(x,y)
 })
 field.addEventListener('mousedown',e=>{
  if(!locked())return
  e.preventDefault()
  if(e.button===0&&active())focus()
 })
 field.addEventListener('contextmenu',e=>{if(locked())e.preventDefault()})
 return {toggle,release,locked,active}
}
