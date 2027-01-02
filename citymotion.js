import {midway} from './sunshow.js?v=26'
import {festival} from './hkshows.js?v=25'
// Activity is computed in metres from the current street tile. The same clock
// drives both the viewfinder and the full-resolution photograph.
import {hongkong,shenzhen,widthOf,offset,projectLL,terrain} from './earth.js?v=26'
import {neighbourhood,siteAt} from './range.js?v=26'
import {spots} from './spots.js?v=26'
import {actorMesh} from './actors.js?v=26'
const {cos,sin,abs,min,max,hypot,floor,PI}=Math
const hash=(x,z)=>((Math.imul(Math.round(x*16),73856093)^Math.imul(Math.round(z*16),19349663))>>>0)%1000003
const mod=(n,d)=>((n%d)+d)%d
const streetSide=hongkong?-1:1
const airport=hongkong?projectLL(22.312,113.934):shenzhen?projectLL(22.634,113.802):{x:-2440,z:-8770}
const airportAngle=hongkong?.21:shenzhen?1.02:.118
const port=projectLL(22.28903,114.168)
function plan(frame){
 const lanes=[],roads=[],{anchor,dem}=frame
 function lane(points,side,walk,spacing,speed,height,seed,hero=false,bus=false){
  const seg=[]
  let length=0,d=Infinity
  for(let i=1;i<points.length;i++){
   const [x,z,y]=points[i-1],[X,Z,Y]=points[i],L=hypot(X-x,Z-z)
   if(L<.05)continue
   const ux=(X-x)/L,uz=(Z-z)/L
   const s=max(0,min(L,(anchor.x-x)*ux+(anchor.z-z)*uz))
   d=min(d,hypot(x+s*ux-anchor.x,z+s*uz-anchor.z))
   seg.push({x,z,ux,uz,y,slope:y==null?0:(Y-y)/L,start:length,end:length+L})
   length+=L
  }
  if(d>(walk?280:545)||length<(walk?14:32))return
  const n=max(1,floor(length/spacing+.18))
  lanes.push({seg,side,walk,speed,height,seed,hero,bus,n,length,d})
 }
 // Local paths follow the hand-modelled plazas rather than driving through them.
 const zones=[]
 function plaza({x,z},angle,radius,fn){
  if(hypot(x-anchor.x,z-anchor.z)>radius+480)return
  zones.push([x,z,radius])
  const A=cos(angle),B=sin(angle)
  const P=(u,v)=>[x+u*A+v*B,z+u*B-v*A]
  const line=(a,b,spacing=10,y,drive=false,bus=false)=>{
   const start=P(...a),end=P(...b),seed=hash(...start)
   lane([start,end],0,!drive,spacing,drive?7.7+seed%3:1.12+seed%7*.078,y,seed,true,bus)
  }
  fn(line)
 }
 if(hongkong){
  plaza({x:-8930,z:-5165},0,183,line=>{
   for(const s of [-1,1]){line([7*s,160],[7*s,15],8.6,8.42);line([s*49,66],[-s*49,66],9,8.45)}
  })
  plaza(projectLL(22.29299,114.17403),0,160,line=>{
   line([-198,10],[198,10],12,4.24);line([194,3],[-194,3],16,4.24)
   line([-190,16],[190,16],21,4.24)
  })
  for(const [lat,lon,a,type] of [[22.31862,114.17,.14,0],[22.3068,114.1698,.14,1],[22.2804,114.1846,-1.52,2]]){
   plaza(projectLL(lat,lon),a,106,line=>{
    for(let s of [-1,1]){
     const u=s*[8.34,2.28,11.2][type]
     line([u,s*94],[u,-s*94],type===1?6.7:9.5,type===1?4.16:4.31)
     line([u*.72,-s*93],[u*.72,s*93],13,4.16)
     if(type!==1){
      const v=s*(type===2?5.34:2.5)
      line([v,-s*99],[v,s*99],47,4.16,true,type===2)
     }
    }
   })
  }
  for(let i of [1,2,15,17])forecourt(i)
 }else if(shenzhen){
  plaza({x:-14016,z:-9264},PI,81,line=>{
   for(const s of [-1,1]){
    line([-34*s,16*s],[34*s,16*s],9)
    line([12*s,41*s],[12*s,-40*s],12)
    line([32*s,-36*s],[32*s,36*s],10)
   }
   line([-8,46],[-8,6],8)
  })
  plaza({x:-32625,z:-5175},-.643501109,177,line=>{
   for(const s of [-1,1]){
    line([-10+14*s,150+30*s],[-10+14*s,150-30*s],7.8)
    line([-10+s*32,141+5*s],[-10-s*32,141+5*s],8.6)
   }
   line([-62,114],[40,114],10)
  })
  for(let i=46;i<60;i++)forecourt(i)
 }else{
  for(let i=55;i<=66;i++)forecourt(i)
  forecourt(68)
  plaza({x:42630,z:-24440},0,442,line=>{
   for(let s of [-1,1]){
    line([s*8,-233],[s*8,-43],13,41.12)
    line([s*7,47],[s*7,287],16,41.14)
    line([-438,s*6],[-67,s*6],14,41.16)
    line([-238,355],[85,355],13,41.11)
    line([s*28,-288],[s*48,-277],8,41.1)
   }
  })
 }
 function forecourt(i){
  const p=spots[i]
  if(!p||p.h>10)return
  plaza(p,-p.yaw,0,line=>{
   line([-22,-8],[22,-8],9)
   line([31,-15],[-31,-15],12)
  })
 }
 // Join consecutive road sections before placing vehicles. Reject sharp turns,
 // grade changes, wrong-way joins and tunnels. One-way rows keep their bearing.
 const ends=new Map()
 const key=(x,z)=>Math.round(x*4)*1048576+Math.round(z*4)
 for(const row of frame.local){
  const {p,k,b,levels}=row
  if(k>7||k===6||p.length<4||!levels&&offset(k,b))continue
  const d=hypot(max(0,row.l-anchor.x,anchor.x-row.r),max(0,row.d-anchor.z,anchor.z-row.t))
  if(d>(k===7?260:505))continue
  const q=[]
  for(let j=0;j<p.length;j+=2)q.push([p[j],p[j+1],levels?.[j/2]])
  const road={q,k,b,w:widthOf(k,b),deck:!!levels,d}
  roads.push(road)
  for(const start of [true,false]){
   const id=key(...(start?q[0]:q.at(-1)))
   if(!ends.has(id))ends.set(id,[])
   ends.get(id).push({road,start})
  }
 }
 roads.sort((a,b)=>a.d-b.d)
 for(const r of roads){
  if(r.used)continue
  r.used=true
  let path=r.q
  for(const forward of [true,false])for(let j=0;j<14;j++){
   const a=forward?path.at(-2):path[1],b=forward?path.at(-1):path[0]
   let best=.89,join
   for(const {road,start} of ends.get(key(...b))||[]){
    if(road.used||r.deck!==road.deck||r.k!==road.k||r.w!==road.w||(road.b&16)!==(r.b&16)||(r.b&16)&&start!==forward)continue
    const q=road.q,p=start?q[1]:q.at(-2)
    const score=((b[0]-a[0])*(p[0]-b[0])+(b[1]-a[1])*(p[1]-b[1]))/(hypot(b[0]-a[0],b[1]-a[1])*hypot(p[0]-b[0],p[1]-b[1]))
    if(score>best){join={road,start};best=score}
   }
   if(!join)break
   join.road.used=true
   const extra=join.start===forward?join.road.q:join.road.q.slice().reverse()
   path=forward?path.concat(extra.slice(1)):extra.slice(0,-1).concat(path)
  }
  const seed=hash(...path[0]),oneWay=r.b&16
  for(const s of [1,-1]){
   const pts=s===1?path:path.slice().reverse()
   if(r.k<6&&(s===1||!oneWay)&&r.w>=4){
    const major=r.k<=3
    lane(pts,oneWay?0:streetSide*min(r.w*.23,1.96),false,major?47:61,(r.k===0?21:major?10:6)+seed%4,undefined,seed+(s+1)*19,false,major&&r.w>=10)
   }
   if(r.d<255&&!r.deck&&r.k>=1&&(r.k!==7||s===1))
    lane(pts,r.k===7?0:r.w/2+.83,true,r.k===7?17:23,1.14+seed%6*.09,undefined,seed+(s+1)*31)
  }
 }
 lanes.sort((a,b)=>Number(b.hero)-Number(a.hero)||a.d-b.d)
 return {lanes:lanes.slice(0,340),zones,dem}
}
// A local flock makes the wide opening shots legible from above. Keep its
// centre fixed in world space so that turning the camera never moves the birds.
function flock(c,time,visible,actors){
 const p=spots[0]
 if(hypot(c.x-p.x,c.z-p.z)>230)return
 const g=terrain(neighbourhood().dem,p.x,p.z)
 const sy=sin(p.yaw),cy=cos(p.yaw)
 const u=mod(time*6.4+61,130)-65
 for(let id=0;id<6;id++){
  const f=25+id*2.92+.26*u,a=u-id*2.86
  const x=p.x+sy*f+cy*a,z=p.z+cy*f-sy*a
  const y=g+p.h+(hongkong?5.6:1)+2.4*cos(.7*time+id*.86)+id*.47
  const distance=hypot(x-c.x,z-c.z,y-c.y)
  if(distance>135||distance<2||!visible(x,y,z,1))continue
  const phase=time*(5.41+id*.33)+id*1.34
  actors.push({x,y,z,id,ux:cy*.8+sy*.6,uz:-sy*.8+cy*.6,kind:'bird',distance,grade:0,phase,scale:1})
 }
}
let cached,network
// Actors are visual only. No writes to the road graph or player collision map.
export function population(c,time,limit=112){
 const frame=neighbourhood()
 if(!c.metro||!frame)return []
 if(cached!==frame){network=plan(frame);cached=frame}
 const {lanes,zones,dem}=network,actors=[]
 const sw=sin(c.yaw),cw=cos(c.yaw),sp=sin(c.pitch),cp=cos(c.pitch)
 const radius=22/c.focal
 const visible=(x,y,z,r)=>{
  const dx=x-c.x,dz=z-c.z,dy=y-c.y,h=dx*sw+dz*cw,t=h*cp+dy*sp
  return t> -r&&abs(dx*cw-dz*sw)<radius*t+r&&abs(dy*cp-h*sp)<radius*t+r
 }
 function special(kind,point,a,side,h,length,speed,phase,id,grade=0){
  const ux=cos(a),uz=sin(a),s=(mod(time*speed/length+phase,1)-.5)*length
  const x=point.x+s*ux+side*uz,z=point.z+s*uz-side*ux,y=h+grade*s
  const distance=hypot(x-c.x,y-c.y,z-c.z)
  if(distance<4300&&visible(x,y,z,32))actors.push({kind,id,x,y,z,ux,uz,grade,scale:1,distance})
 }
 flock(c,time,visible,actors)
 if(!shenzhen&&!hongkong)midway(c,time,visible,actors)
 if(hongkong){
  festival(c,time,visible,actors)
  special('ferry',port,.07,0,0,1640,6.7,.69,11)
  special('ferry',port,.07+PI,220,0,1580,5.8,.219,14)
 }
 if(hypot(c.x-airport.x,c.z-airport.z)<3300){
  special('plane',airport,airportAngle+PI,shenzhen?510:hongkong?602:0,142,5700,69,.47,5,.035)
 }
 const carLimit=floor(limit*.65),walkLimit=limit-carLimit
 let cars=0,walkers=0
 for(const l of lanes){
  const {walk,length,seg,side,speed,seed,n,hero}=l
  if((walk?walkers>=walkLimit:cars>=carLimit)||actors.length>=limit)continue
  const maxD=walk?125:510
  if(l.d>maxD+216)continue
  const gap=length/n
  // One shared lane speed keeps spacing stable. IDs move with their vehicles.
  let k=0
  const offset=time*speed+gap*((seed%991)/991),j0=floor(offset/gap)
  for(let j=0;j<n&&actors.length<limit;j++){
   if(walk?walkers>=walkLimit:cars>=carLimit)break
   const id=seed+mod(j-j0,n)*71
   const s=mod(offset,gap)+gap*j
   while(k<seg.length-1&&seg[k].end<s)k++
   const p=seg[k],{ux,uz}=p,t=s-p.start
   const off=side+(walk?(id%7-3)*.087:0)
   const x=p.x+ux*t+uz*off,z=p.z+uz*t-ux*off
   const d=hypot(x-c.x,z-c.z)
   if(d>maxD||d<(walk?1.55:3.1)&&abs(c.y-terrain(dem,x,z))<4)continue
   const base=terrain(dem,x,z),raised=p.y!=null
   const y=l.height??(raised?p.y+t*p.slope:base+(walk?.052:.101))
   if(!visible(x,y+1,z,walk?1.5:6)||abs(y-c.y)>(walk?155:690))continue
   if(!hero&&zones.some(([a,b,r])=>hypot(x-a,z-b)<r))continue
   if(!raised&&l.height==null){
    const m=siteAt(x,z)
    if(m.water||m.interior!=null||m.roof>y+.35||m.barriers.length)continue
   }
   const kind=walk?'person':l.bus&&(id%6===0||hongkong&&hero&&id===seed)?'bus':hongkong&&id%3===0||shenzhen&&id%8===0?'taxi':'car'
   const grade=walk||l.height!=null?0:raised?p.slope:(terrain(dem,x+ux,z+uz)-terrain(dem,x-ux,z-uz))/2
   if(abs(grade)>.18)continue
   if(!walk&&actors.some(a=>!['person','bird'].includes(a.kind)&&abs(a.y-y)<2.8&&hypot(a.x-x,a.z-z)<(a.kind==='bus'||kind==='bus'?7.9:4.9)))continue
   if(walk)walkers++;else cars++
   actors.push({id,kind,x,y,z,ux,uz,grade,scale:walk?.896+(id%9)*.023:1,distance:hypot(d,c.y-y),phase:time*speed*4.56+id,hk:hongkong,night:c.env?c.env.lamp>.18||c.env.rain>.2:c.light!==0})
  }
 }
 return actors
}
const mesh=actorMesh()
export function movingMesh(c,time,limit){
 mesh.reset()
 for(const actor of population(c,time,limit))mesh.add(actor,c)
 return mesh.finish(c)
}
export function releaseMotion(){cached=network=null}

// Use the same actor ids at every exposure sample. Do not connect the ends
// of a looping route, or unrelated vehicles that merely share a colour.
export function exposureSequence(c,time,limit,paused=false){
 if(paused||!c.metro||!(c.t>0&&c.t<=30))return null
 const duration=1/c.t,n=min(16,2+Math.ceil(duration*18))
 const frames=Array.from({length:n},(_,i)=>population(c,time+duration*i/(n-1),limit))
 if(!frames.some(f=>f.length))return null
 // Bright points integrate additively across the entire shutter interval.
 // Build their trajectories once in time, avoiding dim 1/N spark fragments.
 const flashes=[]
 if(!shenzhen)for(const f of frames){
  const a=f.find(v=>v.kind==='spark')
  if(a){flashes.push({...a,duration});break}
 }
 const trails=[]
 if(c.t<=15)for(let i=1;i<n;i++){
  const prev=new Map(frames[i-1].map(a=>[a.id,a]))
  for(const a of frames[i]){
   if(!a.night||!['bus','taxi','car'].includes(a.kind))continue
   const b=prev.get(a.id)
   if(b&&b.kind===a.kind&&hypot(a.x-b.x,a.z-b.z,a.y-b.y)<30*duration/(n-1))trails.push([a,b])
  }
 }
 return {length:n,trails:trails.length,frame(i){
  mesh.reset()
  for(const actor of frames[i])if(actor.kind!=='spark')mesh.add(actor,c)
  for(const flash of flashes)mesh.add(flash,c)
  for(const [a,b] of trails)mesh.trail(a,b,c.env?.wet??0)
  return mesh.finish(c)
 }}
}
