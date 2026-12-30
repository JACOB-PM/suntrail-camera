import {projection} from './camera.js?v=14'

// Keep the scale linear so coalescing mouse events doesn't alter a turn.
export function mouseDelta(cam,w,h,dx,dy,precision,rate){
 const scale=rate*(precision ? .16 : 1)/projection(w,h,cam.focal)
 return [dx*scale/Math.max(.6,Math.cos(cam.pitch)),-dy*scale]
}

// A native lock allows continuous turns. In an embedded or restricted page
// the pointer remains free to leave, so only follow motion inside the game.
export function createMouseLook(field,{available,prepare,changed,turn,focus},doc=document){
 let mode='cursor',attempt=0,last=null
 const locked=()=>doc.pointerLockElement===field
 const active=()=>available()&&(mode==='window'||mode==='locked'&&locked())
 function setMode(next){
  const previous=mode
  mode=next;last=null
  if(previous!==next&&[previous,next].some(x=>x==='locked'||x==='window'))changed(next!=='cursor',next==='window')
 }
 function release(){
  attempt++
  setMode('cursor')
  if(locked())doc.exitPointerLock()
 }
 function windowMode(id){
  if(id!==attempt||mode!=='pending'||locked())return
  setMode(available()?'window':'cursor')
 }
 function toggle(){
  if(mode!=='cursor'||locked()){release();return}
  if(!available())return
  prepare()
  setMode('pending')
  const id=++attempt
  if(!field.requestPointerLock||!doc.exitPointerLock){windowMode(id);return}
  try{
   // Both event-only implementations and Promise-returning browsers.
   const request=field.requestPointerLock()
   request?.catch(()=>windowMode(id))
  }catch{windowMode(id)}
 }
 doc.addEventListener('pointerlockchange',()=>{
  if(locked()){
   if(!available()||mode==='cursor'){release();return}
   setMode('locked')
  }else if(mode==='locked')setMode('cursor')
 })
 doc.addEventListener('pointerlockerror',()=>windowMode(attempt))
 doc.addEventListener('mousemove',e=>{
  if(!active())return
  let x=e.movementX,y=e.movementY
  if(mode==='window'){
   const previous=last
   last=[e.clientX,e.clientY]
   if(!previous)return
   x=e.clientX-previous[0];y=e.clientY-previous[1]
  }
  if(Number.isFinite(x)&&Number.isFinite(y)&&(x||y))turn(x,y)
 })
 field.addEventListener('mouseleave',()=>{if(mode==='window')release()})
 field.addEventListener('mousedown',e=>{
  if(!active())return
  e.preventDefault()
  if(e.button===0)focus()
 })
 field.addEventListener('contextmenu',e=>{if(active())e.preventDefault()})
 return {toggle,release,locked,active}
}
