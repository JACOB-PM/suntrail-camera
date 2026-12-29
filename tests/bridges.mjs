import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {build} from '../metromesh.js?v=11'
import {register,regionalStep,climb,siteAt,setDown} from '../range.js?v=11'
global.fetch=async url=>new Response(await readFile(url))
const dem={x:-160,z:-160,w:11,h:11,y:new Int16Array(121).fill(40)}
const road={k:2,b:34,l:-100,r:100,d:0,t:0,p:[-100,0,-60,0,-30,0,30,0,60,0,100,0],levels:[10.1,13,16,16,13,10.1]}
const water={k:17,l:-9,r:9,d:-30,t:30,p:[-9,-30,9,-30,9,30,-9,30]}
register({dem,anchor:{x:0,z:0},local:[road,water]})
const c={x:-108,z:0,y:11.82,flying:false,pitch:0}
for(let i=0;i<1080;i++){
 let x=-108+(i+1)*.2
 regionalStep(c,x,0);assert.equal(c.x,x)
 if(Math.abs(x)<1)assert.ok(c.y>17.7)
}
assert.ok(c.y<12)
for(let airborne of [false,true]){
 Object.assign(c,{x:24,z:-12,y:12,flying:airborne})
 for(let i=0;i<=120;i++){const z=-12+i*.2;regionalStep(c,24,z);assert.equal(c.z,z);assert.ok(c.y<13)}
}
Object.assign(c,{x:22,z:0,y:12,flying:true});climb(c,50);assert.ok(c.y<15);setDown(c);assert.ok(c.y<12)
Object.assign(c,{x:0,z:0,y:79,flying:true});assert.equal(setDown(c),'here');assert.ok(c.y>17)
console.log('Synthetic ramp, river, landing, walking and flying underneath passed')
const frame=await build(14030,949)
const path=frame.local.filter(r=>r.k===2&&r.r>13550&&r.l<14665&&r.z<1000&&r.z>750&&r.levels&&r.p[0]>r.p.at(-2)&&r.b===228).sort((a,b)=>a.l-b.l)
assert.equal(path.length,3)
const line=[[13602.5,926.25]]
for(let row of path)for(let j=row.p.length-2;j>=0;j-=2)line.push([row.p[j],row.p[j+1]])
console.log('spans',line.length,frame.stats,frame.tris)
// Continue down the east approach, not just up to the last span.
const extra=await build(14665,760)
let end=line.at(-1)
for(let i=0;i<35;i++){
 const next=extra.local.find(r=>r.k===2&&r.p[0]===end[0]&&r.p[1]===end[1]&&r.p.at(-2)>end[0]||r.k===2&&r.p.at(-2)===end[0]&&r.p.at(-1)===end[1]&&r.p[0]>end[0])
 if(!next)break
 let a=Array.from(next.p)
 if(a[0]===end[0])a=a.reduce((p,t,j)=>{if(j%2===0)p.unshift(a[j],a[j+1]);return p},[])
 for(let j=a.length-4;j>=0;j-=2)line.push([a[j],a[j+1]])
 end=line.at(-1)
 if(!next.levels||end[0]>14940)break
}
console.log('east exit',end)
let state=frame
for(const coords of [line,line.toReversed()]){
 const [x,z]=coords[0]
 state=await build(x,z);register(state)
 Object.assign(c,{x,z,y:300,flying:true});assert.equal(setDown(c),'here')
 let meters=0
 for(const [nx,nz] of coords.slice(1)){
  const dx=nx-c.x,dz=nz-c.z,L=Math.hypot(dx,dz),x=c.x,z=c.z,n=Math.ceil(L/.203)
  for(let j=1;j<=n;j++){
   if(Math.abs(c.x-state.anchor.x)>160){state=await build(c.x,c.z);register(state)}
   const X=x+j/n*dx,Z=z+j/n*dz
   regionalStep(c,X,c.z);regionalStep(c,c.x,Z)
   if(c.x!==X||c.z!==Z){console.log('stuck',c.x,c.z,c.y,'target',X,Z,siteAt(X,Z));process.exit(1)}
   meters+=L/n
  }
 }
 assert.ok(meters>1000)
 console.log('6th Street',meters.toFixed(1),'m passed')
}
