import {deckAt} from './decks.js?v=26'
import {adoptWorld} from './engine.js?v=23'
import {shenzhen,region,MX,MZ,east,terrain,inside,nearestSegment,widthOf,offset,inBounds,jsonBin} from './earth.js?v=26'
const {min,max,abs,floor,ceil,cos,sin,PI}=Math
let worker,sequence=0,pending,cache,roofCells,roads=[],lookup
export let streetNames=[]
export const neighbourhood=()=>cache
export function streetIndex(){
 if(!lookup)lookup=jsonBin('streets').then(ns=>streetNames=region==='metro'?ns.concat('Harbor Boulevard'):ns).catch(e=>{lookup=null;throw e})
 return lookup
}
export const regionalCeiling=region==='metro'?600:1200
export function baseAt(x,z){return cache?siteAt(x,z).y:0}
const index=(x,z)=>floor(x/24)*8192+floor(z/24)
function nearby(x,z){return roofCells?.get(index(x,z))||[]}
export function register(frame){
 cache=frame;roofCells=new Map();roads=[]
 for(let a of frame.local){
  if(a.k<13)roads.push(a)
  if(a.k<12&&!a.levels&&!offset(a.k,a.b))continue
  const pad=a.k<16?widthOf(a.k,a.b)*.5:0
  for(let i=floor((a.l-pad)/24);i<=floor((a.r+pad)/24);i++)
   for(let j=floor((a.d-pad)/24);j<=floor((a.t+pad)/24);j++){
    const id=i*8192+j
    if(!roofCells.has(id))roofCells.set(id,[])
    roofCells.get(id).push(a)
   }
 }
}
export function closestStreet(x,z,maxDistance=72){
 let best=null
 for(let row of roads){
  if(row.k>5||!row.m)continue
  if(row.l>x+maxDistance||row.r<x-maxDistance||row.d>z+maxDistance||row.t<z-maxDistance)continue
  const q=nearestSegment(x,z,row)
  if(q?.d<maxDistance){best=q;maxDistance=q.d}
 }
 return best
}
export function siteAt(x,z){
 let y=terrain(cache.dem,x,z),water=y<.25,pier=false,roof=0
 let interior
 const decks=[],barriers=[]
 for(let row of nearby(x,z)){
  if(row.k>=16){
   if(x<row.l||x>row.r||z<row.d||z>row.t||!inside(x,z,row.p))continue
   if(row.barrier!=null){barriers.push(row.barrier);continue}
   if(row.interior!=null)interior=row.interior
   if(row.skyRoof)decks.push(row.skyRoof)
   else if(row.k===16)roof=max(roof,row.roof)
   if(row.k===17)water=true
   if(row.lake===2)water=false
   if(row.k===21)pier=true
  }else if(row.levels){
   const height=deckAt(row,x,z)
   if(height!=null)decks.push(height)
  }else if(nearestSegment(x,z,row)?.d<widthOf(row.k,row.b)*.5){
   if(row.k===12)pier=true
   else if(row.k===13)water=true
   else decks.push(y+offset(row.k,row.b)+.096)
  }
 }
 if(pier){y=max(y,4.09);water=false}
 return {y:max(0,y),water,roof,decks,interior,barriers}
}
const eye=1.82
// Choose a continuous walkable layer. A bridge is a slab: pedestrians can
// pass beneath it, cross water on it, or land on it from above.
function fits(x,z,previous=Infinity){
 if(!inBounds(x,z))return
 const {water,roof,y,decks,barriers}=siteAt(x,z)
 let best,delta=Infinity
 function test(floor){
  if(barriers.some(b=>abs(b-floor)<1.36)||roof>floor+1.36||decks.some(d=>d>floor+.65&&d<floor+eye+.93))return
  if(previous===Infinity){if(best==null||floor+eye>best)best=floor+eye;return}
  const gap=abs(floor+eye-previous)
  if(gap<=1.45&&(gap<delta||gap===delta&&floor+eye>best)){best=floor+eye;delta=gap}
 }
 for(const d of decks)test(d)
 // A shallow ramp replaces the ground until there is room underneath.
 if(!water&&!decks.some(d=>d>y+.03&&d<y+eye+.93))test(y)
 return best
}
function airBand(x,z,h){
 const {roof,y,decks}=siteAt(x,z)
 let low=max(y+1.3,roof+1),high=y+regionalCeiling
 for(const d of decks){
  if(h<d-.5)high=min(high,d-1.23)
  else low=max(low,d+.99)
 }
 return {low,high}
}
export function riseRegional(c,h,pitch){
 let {roof,y,decks}=siteAt(c.x,c.z)
 c.y=max(roof+2,...decks.map(d=>d+2),y+max(1.3,min(regionalCeiling,h)));c.flying=true;c.pitch=pitch
}
export function setDown(c){
 function test(x,z){
  const inside=!c.flying?siteAt(x,z).interior:undefined
  let h=fits(x,z,inside==null?Infinity:inside+eye)
  if(c.flying&&h>c.y+1){
   const {roof,y,water,decks}=siteAt(x,z)
   const floors=[...decks,...water?[]:[y]].filter(d=>d+eye<=c.y+1&&d+.01>=roof&&!decks.some(b=>b>d+.65&&b<d+eye+.93))
   h=floors.length?max(...floors)+eye:undefined
  }
  if(!h)return false
  Object.assign(c,{x,z,y:h,flying:false,pitch:min(.65,max(-.18,c.pitch))})
  return true
 }
 if(test(c.x,c.z))return 'here'
 for(let r=.75;r<=115;r+=r<15?.8:2.2){
  const count=ceil(r*3.4+6)
  for(let j=0;j<count;j++){
   const a=j*PI*2/count
   if(test(c.x+r*cos(a),c.z+r*sin(a)))return 'near'
  }
 }
 return 'home'
}
export function regionalStep(c,x,z){
 if(!cache||!inBounds(x,z)||abs(cache.anchor.x-x)>418||abs(cache.anchor.z-z)>418)return
 if(!c.flying){
  const h=fits(x,z,c.y)
  if(!h)return
  c.x=x;c.z=z;c.y=h
 }else{
  const {low,high}=airBand(x,z,c.y)
  if(low>high||low>c.y+1.3||high<c.y-.3)return
  c.x=x;c.z=z;c.y=max(low,min(high,c.y))
 }
}
export function climb(c,dh){
 const {low,high}=airBand(c.x,c.z,c.y)
 if(low<=high)c.y=max(low,min(high,c.y+dh))
}
// Retain at most one previous manual destination. Never retain streaming
// frames during flight, or keep a second large mesh on low-memory devices.
let previous
// Keep the target inside the quiet zone of nextRegion (114 m).
const same=(f,x,z)=>f&&max(abs(f.anchor.x-x),abs(f.anchor.z-z))<=110
function activate(frame,manual){
 const limit=(globalThis.navigator?.deviceMemory??4)<=2?0:22e6
 previous=manual&&cache&&cache.tris*40<=limit?cache:null
 register(frame);adoptWorld(frame)
}
function cancel(){pending?.resolve(false);pending=null}
export function clearRegion(){
 cancel();worker?.terminate();worker=previous=cache=roofCells=null;roads=[];retry=0
}
const lookAhead=.78
export function usefulRegion(c,active,next,vx,vz){
 const distance=(x,z,a)=>max(abs(x-a.x),abs(z-a.z))
 if(distance(c.x,c.z,next)>418)return false
 const x=c.x+vx*lookAhead,z=c.z+vz*lookAhead
 // After reversing we may still be inside the old request, but about to
 // leave it. Keep whichever region offers more room in the new direction.
 return distance(x,z,next)<distance(x,z,active)
}
export function requestFrame(x,z,viewer=null,vx=0,vz=0){
 if(!viewer&&(same(cache,x,z)||same(previous,x,z))){
  cancel()
  if(!same(cache,x,z))activate(previous,true)
  return Promise.resolve(true)
 }
 if(!worker){
  worker=globalThis.suntrailWorker??new Worker(new URL('./metro-worker.js?v=26'+(region==='metro'?'':'&city='+region),import.meta.url),{type:'module'})
  delete globalThis.suntrailWorker
  worker.onmessage=({data})=>{
   if(!pending||data.id!==pending.id)return
   const {resolve,reject,viewer,vx,vz}=pending;pending=null
   if(data.error){reject(Error(data.error));return}
   // A sharp reversal during a slow load can put the camera outside
   // the incoming region. Leave the previous valid frame in place.
   const a=data.frame.anchor
   if(viewer&&!usefulRegion(viewer,cache.anchor,a,vx,vz)){resolve(false);return}
   try{activate(data.frame,!viewer);resolve(true)}catch(e){reject(e)}
  }
  worker.onerror=e=>{
   // Keep the last complete region navigable while a failed refresh retries.
   pending?.reject(Error(e.message||'地图数据加载失败'));pending=null
   worker?.terminate();worker=null
  }
 }
 cancel()
 return new Promise((resolve,reject)=>{
  const id=++sequence
  const timer=setTimeout(()=>{
   if(pending?.id!==id)return
   pending=null
   worker?.terminate();worker=null
   reject(Error('街区加载超时'))
  },35000)
  pending={id,viewer,vx,vz,
   resolve(value){clearTimeout(timer);resolve(value)},
   reject(error){clearTimeout(timer);reject(error)}
  }
  try{worker.postMessage({x,z,id})}catch(e){pending.reject(e);pending=null}
 })
}
let retry=0
// Lead the worker along actual travel, including when strafing or backing
// up. A longer stride at cruise reduces GPU uploads for the same route.
export function nextRegion(c,anchor,vx=0,vz=0){
 const speed=max(abs(vx),abs(vz))
 const lead=speed>30?lookAhead:0
 const x=max(-MX+24,min(east-24,c.x+vx*lead)),z=max(-MZ+24,min(MZ-24,c.z+vz*lead))
 if(max(abs(x-anchor.x),abs(z-anchor.z))>=min(246,114+lead*speed*.69))return {x,z}
 // Catch up on sharp turns, near map edges or during deceleration.
 if(max(abs(c.x-anchor.x),abs(c.z-anchor.z))>=207)return {x:c.x,z:c.z}
}
export function followRegion(c,redraw,failed,vx=0,vz=0){
 if(pending?.viewer){pending.vx=vx;pending.vz=vz}
 if(!cache||pending||performance.now()<retry)return
 const target=nextRegion(c,cache.anchor,vx,vz)
 if(!target)return
 requestFrame(target.x,target.z,c,vx,vz).then(ok=>{if(ok)redraw()}).catch(()=>{retry=performance.now()+4000;failed()})
}

export function waitingRegion(c){
 return cache&&(pending?.viewer||performance.now()<retry)&&max(abs(c.x-cache.anchor.x),abs(c.z-cache.anchor.z))>415
}
