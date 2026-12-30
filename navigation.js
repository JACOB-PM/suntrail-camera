import {regionalStep,baseAt,climb,riseRegional,setDown} from './range.js?v=14'
import {cityGround,cityFits,moveCity} from './losangeles.js?v=14'
import {edge,ground} from './coast.js?v=14'
import {clamp} from './engine.js?v=14'
import {roof} from './airspace.js?v=14'

const {max,min,hypot,sin,cos,PI}=Math
export const gears=[
 {label:'步行',kmh:9,lift:5},
 {label:'电瓶车',kmh:32,lift:9},
 {label:'汽车',kmh:80,lift:15},
 {label:'城际',kmh:160,lift:19,ramp:.24},
 {label:'高铁',kmh:350,lift:23,ramp:.34},
 {label:'直升机',kmh:600,lift:28,ramp:.44},
 {label:'客机',kmh:900,lift:38,ramp:.56}
]
// Integrate a linear launch ramp over the exact input time. Releasing the
// controls stops immediately so the photographer can hold a composition.
export function driveInput(side,forward,gear,elapsed,dt){
 const duration=gears[gear].ramp
 if(!duration||dt<=0)return [side,forward]
 const length=hypot(side,forward)
 if(!length)return [0,0]
 const area=t=>t<duration?t*t/(2*duration):t-duration/2
 const drive=elapsed>=duration?1:(area(elapsed+dt)-area(elapsed))/dt
 // Fine control near the stick centre, full speed at its outer edge.
 const strength=min(1,length)
 const k=drive*strength*(.24+.76*strength)/length
 return [side*k,forward*k]
}
export const ceiling=120
export const minPitch=c=>c.flying?-PI/2:-1.15
function level(city,x,z){
 if(city)return max(0,cityGround(x,z))
 return x<edge(z)?0:max(0,ground(x,z))
}
export const altitude=c=>c.y-(c.metro?baseAt(c.x,c.z):level(c.city,c.x,c.z))
function floorAt(city,x,z){
 return max(level(city,x,z)+1.25,roof(x,z)+.88)
}
function shoreFits(x,z){
 return z>=-8.6&&z<=39.2&&x>=edge(z)+.52&&x<=14.15&&
   hypot(x-7.38,z-35)>1.95&&!(x>9.33&&z>28.4&&z<33.6)
}
function shoreStep(c,dx,dz){
 const z=clamp(c.z+dz,-8.6,39.2),x=clamp(c.x+dx,edge(z)+.52,14.15)
 if(shoreFits(x,z)){c.x=x;c.z=z}
 else if(shoreFits(c.x,z))c.z=z
 else if(shoreFits(x,c.z))c.x=x
 c.y=ground(c.x,c.z)+1.66
}
export function takeOff(c,height=14,pitch=min(c.pitch,-.39)){
 if(c.metro)return riseRegional(c,height,pitch)
 c.flying=true
 c.y=max(floorAt(c.city,c.x,c.z),level(c.city,c.x,c.z)+clamp(height,1.25,ceiling))
 c.pitch=pitch
}
function landable(city,x,z){
 if(!(city?cityFits(x,z):shoreFits(x,z)))return false
 return roof(x,z)<level(city,x,z)+1.55
}
// If over the ocean or inside a building footprint, search from the camera
// outwards. Check both the walk mesh and visible geometry before touchdown.
export function land(c){
 if(c.metro)return setDown(c)
 function touch(x,z){
  c.x=x;c.z=z;c.y=level(c.city,x,z)+1.66
  c.pitch=clamp(c.pitch,-.18,.65);c.flying=false
 }
 if(landable(c.city,c.x,c.z)){touch(c.x,c.z);return 'here'}
 for(let r=.5;r<130;r+=.5){
  const n=Math.ceil(2*PI*r/.65)
  for(let i=0;i<n;i++){
   const a=i*2*PI/n,x=c.x+r*sin(a),z=c.z+r*cos(a)
   if(landable(c.city,x,z)){touch(x,z);return 'near'}
  }
 }
 return 'home'
}
function airStep(c,x,z){
 if(c.city?x< -170||x>162||z< -208||z>218:x< -52||x>21||z< -15||z>44)return false
 const bottom=floorAt(c.city,x,z)
 // Follow sloping ground, but stop at vertical faces until the pilot climbs.
 if(bottom>c.y+1.05)return false
 c.x=x;c.z=z;c.y=clamp(c.y,bottom,level(c.city,x,z)+ceiling)
 return true
}
export function navigate(c,side,forward,lift,dt,gear,slow){
 const {kmh,lift:rise}=gears[gear]
 const speed=slow?1.25:kmh/3.6
 const step=dt*speed/max(1,hypot(side,forward))
 const u=sin(c.yaw),v=cos(c.yaw)
 let dx=(side*v+forward*u)*step,dz=(forward*v-side*u)*step,dy=c.flying?dt*lift*(slow?1.5:rise):0
 const steps=max(1,Math.ceil(hypot(dx,dz,dy)/.21))
 dx/=steps;dz/=steps;dy/=steps
 const {x,y,z}=c
 for(let i=0;i<steps;i++){
  if(c.metro){
   if(dy&&c.flying)climb(c,dy*(slow?1:2))
   if(dx)regionalStep(c,c.x+dx,c.z)
   if(dz)regionalStep(c,c.x,c.z+dz)
  }else if(c.flying){
   if(dy)c.y=clamp(c.y+dy,floorAt(c.city,c.x,c.z),level(c.city,c.x,c.z)+ceiling)
   if(dx)airStep(c,c.x+dx,c.z)
   if(dz)airStep(c,c.x,c.z+dz)
  }else if(c.city)moveCity(c,dx,dz)
  else shoreStep(c,dx,dz)
 }
 return hypot(c.x-x,c.z-z,c.y-y)
}
