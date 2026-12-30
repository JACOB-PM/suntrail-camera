import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
globalThis.location={search:'?city=sz'}
global.fetch=async url=>new Response(await readFile(url))
const {railData,replaced,approach}=await import('../urban.js?v=12')
const {build}=await import('../metromesh.js?v=12')
const {register,siteAt}=await import('../range.js?v=12')
const {spots}=await import('../spots.js?v=12')
const {paintRail}=await import('../raildraw.js?v=12')
const {decode,binary,cellsAround,inside}=await import('../earth.js?v=12')
const d=await railData()
assert.equal(d.poi.filter(q=>q.type===1).length,11)
assert.equal(d.poi.filter(q=>q.type===2).length,20)
assert.ok(d.gates.length>1500&&d.address.length>2000)
for(let [n,t,x,z,a,l,r,id,s] of d.stops){
 const q=d.lines[id];assert.equal(q.type,t)
 assert.ok(Number.isFinite(a)&&Math.abs(s)===1&&[0,-1,1].includes(l))
}
for(const p of d.poi)for(let air of [false,true]){
 const q=approach(p,air,d)
 assert.ok(Number.isFinite(q.x+q.z+q.yaw))
}
const seen=new Set()
let ink=''
const ctx=new Proxy({},{get:(_,k)=>()=>{if(k==='stroke')seen.add(ink)},set:(_,k,c)=>{if(k==='strokeStyle')ink=c;return true}})
paintRail(ctx,d,x=>500+x/110,z=>300-z/110,.009,1000,600,-1)
assert.ok(seen.size>=6)
for(let i=0;i<4;i++){
 const p=spots[i+21],frame=await build(p.x,p.z)
 register(frame)
 const q=d.poi.find(q=>q.type===[1,2,0,3][i]&&p.name.includes(q.name.slice(0,-1)))
 assert.ok(q&&frame.stats.rails>20&&frame.stats.stops>0,p.name)
 const a=siteAt(q.x,q.z)
 if(i!==1)assert.ok(a.decks.some(h=>h>a.y+4),q.name+' track missing')
 assert.ok(!a.roof,q.name+' has a solid station block')
 console.log(p.name,frame.stats.rails,'segments',frame.stats.stops,'stations')
}
const h=d.poi.find(p=>p.name==='华强北站')
assert.equal(h.level,-1)
let removed=0
for(const id of cellsAround(h.x,h.z,350)){
 for(const q of decode(await binary(id),id))if(q.k===16&&replaced(q.p)&&inside(h.x,h.z,q.p))removed++
}
assert.ok(removed>0)
const f=await build(h.x,h.z)
assert.ok(f.stats.entries>0)
assert.equal(f.stats.rails,0)
assert.ok(!f.local.some(q=>q.k===16&&q.roof&&replaced(q.p)))
console.log('Underground metro hidden,',f.stats.entries,'entries. Map and arrival checks passed.')
