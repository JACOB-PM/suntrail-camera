// Exercise the real city tiles in separate module contexts, as on a city switch.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
if(!process.argv[2]){
 for(const region of ['sz','metro'])execFileSync(process.execPath,[fileURLToPath(import.meta.url),region],{stdio:'inherit'})
 process.exit(0)
}
const sz=process.argv[2]==='sz'
globalThis.location={search:sz?'?city=sz':''}
global.fetch=async url=>new Response(await readFile(url))
const {spots}=await import('../spots.js?v=21')
const {build}=await import('../metromesh.js?v=23')
const {register,regionalStep,siteAt,setDown,climb}=await import('../range.js?v=23')
function walk(x,z,a,b){
 const c={x,z,pitch:0}
 assert.equal(setDown(c),'here')
 const n=Math.ceil(Math.hypot(a-x,b-z)/.2)
 for(let i=1;i<=n;i++){
  const X=x+(a-x)*i/n,Z=z+(b-z)*i/n
  regionalStep(c,X,c.z)
  regionalStep(c,c.x,Z)
  assert.deepEqual([c.x,c.z],[X,Z],'blocked at '+X+', '+Z)
 }
 return c.y
}
if(sz){
 assert.match(spots[46].name,/COCO/)
 assert.ok(spots[61].mall&&spots[61].alias.includes('坪洲'))
 for(const [x,z] of [[-14016,-9264],[-13920,-9130]]){
  register(await build(x,z))
  const floor=siteAt(-14016,-9264)
  assert.equal(floor.roof,0)
  assert.equal(floor.decks.length,0)
  assert.equal(siteAt(-14016,-9184).y-floor.y,4)
  assert.ok(siteAt(-13956,-9228).roof>floor.y+10)
  assert.equal(walk(-14016,-9130,-14016,-9264),floor.y+1.82)
  assert.equal(walk(-14111,-9264,-14016,-9264),floor.y+1.82)
  const c={x:-14016,z:-9264,y:100,pitch:0,flying:true}
  climb(c,-120)
  assert.ok(c.y<floor.y+2)
  assert.equal(setDown(c),'here')
  assert.equal(c.y,floor.y+1.82)
 }
 register(await build(spots[61].x,spots[61].z))
 walk(-32757.5,-5310.75,-32699,-5266)
 assert.ok(siteAt(-32625,-5175).roof>20)
}else{
 assert.match(spots[40].name,/主题建筑/)
 assert.ok(!spots[67].mall)
 register(await build(-2575,-9534))
 const low=walk(-2575,-9534,-2645,-9534)
 const high=walk(-2569,-9544,-2640,-9534)
 assert.ok(high-low>5&&high-low<10)
 assert.ok(siteAt(-2678,-9529).roof>50)
}
