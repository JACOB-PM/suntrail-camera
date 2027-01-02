// Additional exterior data is kept separate from streamed geometry. The map
// and worker use the same footprint keys, in quarter metres.
import {jsonBin,shenzhen} from './earth.js?v=26'
let task,walls,skipped
export const modeNames=['地铁','坪山云巴','龙华有轨电车','穗深城际','铁路']
export const inks=['#00867b','#116fd1','#b5770b','#934bbb','#55697f']
export function railData(){
 if(!shenzhen)return Promise.resolve()
 return task??=jsonBin('transit').then(d=>{
  skipped=new Set(d.skip)
  d.lines=d.lines.map(([type,level,yard,points])=>{
   let l=Infinity,r=-l,b=l,t=r,p=Float32Array.from(points,v=>v/4)
   for(let j=0;j<p.length;j+=2){
    l=Math.min(l,p[j]);r=Math.max(r,p[j]);b=Math.min(b,p[j+1]);t=Math.max(t,p[j+1])
   }
   return {type,level,yard,p,l,r,b,t}
  })
  d.poi=d.stops.map(([name,type,x,z,a,level,route,idx,side])=>({name:name.endsWith('站')?name:name+'站',type,x,z,en:(route&&route.includes(modeNames[type])?route:modeNames[type])+[' · 地下',' · 地面',' · 高架'][level+1],rail:true,level,a,side,yaw:Math.PI/2-a,focal:24,pitch:.14}))
  d.address=d.places.map(([name,x,z])=>({name,x,z,en:'城市建筑',building:true}))
  d.gates=d.entries.map(([x,z,ref,name,a])=>({name:name+'站'+ref+'口',en:'地铁出入口',x,z,a,gate:true}))
  return d
 }).catch(e=>{task=null;throw e})
}
const key=p=>p[0]*1600000+p[1]*4
export const replaced=p=>skipped?.has(key(p))
export const facadeInfo=p=>walls?.get(key(p))
export async function cityData(){
 if(!shenzhen)return
 const [d,list]=await Promise.all([railData(),jsonBin('facades')])
 walls=new Map(list.map(([k,cat,name,c])=>[k,{cat,name,color:c?parseInt(c.slice(1),16):0}]))
 return d
}

// Frame a facade from outside and keep arrivals clear of the train itself.
export function approach(p,air,data){
 if(!p.rail&&!p.building&&!p.gate)return p
 let {x,z,a,side,type}=p
 if(!air&&p.rail&&p.level<0){
  let gate=data?.gates.find(q=>q.name.startsWith(p.name))
  if(gate)return approach(gate,false,data)
 }
 if(p.gate){
  return {...p,x:x+10*Math.cos(a)+3*Math.sin(a),z:z+10*Math.sin(a)-3*Math.cos(a),yaw:Math.atan2(-10*Math.cos(a)-3*Math.sin(a),-10*Math.sin(a)+3*Math.cos(a)),pitch:.05,focal:26}
 }
 if(p.building||p.level<0){
  const b=air?160:58
  return {...p,x:x+b*.57,z:z-b,yaw:Math.atan2(-.57,1),pitch:air?-.36:.14,focal:24}
 }
 const lead=air?[113,55,46,127,165][type]:[80,31,29,95,112][type]
 const lateral=(air?[42,21,18,48,66]:[17,12,10,20,28])[type]*-side
 const dx=lead*Math.cos(a)+lateral*Math.sin(a),dz=lead*Math.sin(a)-lateral*Math.cos(a)
 return {...p,x:x+dx,z:z+dz,yaw:Math.atan2(-dx,-dz),pitch:air?-.17:.13,h:air?[31,21,11,36,51][type]:0,focal:air?31:23}
}
