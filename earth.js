import {shoreline} from './lake.js?v=14'
// Tangent plane on the WGS84 ellipsoid. Metres east / north.
const {sin,cos,sqrt,PI,asin,abs,min,max,floor,hypot}=Math
const target=new URLSearchParams(globalThis.location?.search).get('city')
export const shenzhen=target==='sz',hongkong=target==='hk'
export const region=hongkong?'hk':shenzhen?'sz':'metro',cityName=hongkong?'香港':shenzhen?'深圳':'洛杉矶'
const lat0=hongkong?22.36:shenzhen?22.62:34.03,lon0=hongkong?114.13:shenzhen?114.185:-118.38
const R=PI/180,s=sin(lat0*R),c=cos(lat0*R),e=.00669437999014132,N=6378137/sqrt(1-e*s*s)
export const columns=shenzhen?26:16,rows=hongkong?12:shenzhen?16:18,MX=columns*2048,MZ=rows*2048
export function projectLL(lat,lon){
 const u=(lon-lon0)*R,v=lat*R,n=6378137/sqrt(1-e*sin(v)**2)
 return {x:n*cos(v)*sin(u),z:c*n*(1-e)*sin(v)-s*n*cos(v)*cos(u)+N*e*s*c}
}
export function coordinates(x,z){
 let v=lat0*R+z/6355000,u
 for(let i=0;i<4;i++){
  const sv=sin(v),cv=cos(v),n=6378137/sqrt(1-e*sv*sv)
  u=asin(x/(cv*n));v+=(z-(c*n*(1-e)*sv-s*n*cv*cos(u)+N*e*s*c))/6355000
 }
 return [v/R,u/R+lon0]
}
export const coordText=(x,z)=>coordinates(x,z).map(t=>t.toFixed(5)).join(', ')
export const east=region==='metro'?MX+20480:MX
export const inBounds=(x,z)=>x>-MX+24&&x<east-24&&abs(z)<MZ-24
export const distanceText=d=>d>999?(d/1000).toFixed(2)+' km':Math.round(d)+' m'
const roads=[17,13,17,14,11,8.5,4.2,2.1,6.3,3.2,48,20,8,6]
export const widthOf=(k,flag)=>k===13?flag:(flag&15)&&k<6?(flag&15)*3.34+(k===0?3.7:2.1):roads[k]
export const offset=(kind,flags)=>kind===12?4:kind<10&&flags&32?min(15,max(1,flags>>6)*4.6):0
export function inside(x,z,p){
 let yes=false
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
  if(p[i+1]>z!==p[j+1]>z&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])yes=!yes
 }
 return yes
}
// A block contains separately compressed cells. Decode only those in view.
const bundles=new Map()
function packID(id){return hongkong?floor(id%columns/3)+floor(id/columns/3)*6:floor(id%columns/4)+floor(id/columns/4)*7}
async function block(id){
 const group=packID(id)
 if(!bundles.has(group)){
  if(bundles.size>=6)bundles.delete(bundles.keys().next().value)
  const promise=download('pack'+group).catch(e=>{bundles.delete(group);throw e})
  bundles.set(group,promise)
 }
 const bin=await bundles.get(group),view=new DataView(bin)
 for(let n=0;n<view.getUint32(0,true);n++){
  const pos=4+12*n
  if(view.getUint32(pos,true)!==id)continue
  const start=view.getUint32(pos+4,true)
  return inflate(bin.slice(start,start+view.getUint32(pos+8,true)))
 }
 throw Error('地图缺少分块 '+id)
}
async function inflate(b){
 if(new Uint8Array(b)[0]!==31)return b
 return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
export const binary=name=>(shenzhen||hongkong)&&typeof name==='number'?block(name):download(name)
async function download(name){
 const url=new URL('./'+region+'/'+name+'.bin',import.meta.url)
 let err
 for(let j=0;j<2;j++){
  try{
   const response=await fetch(url)
   if(!response.ok)throw Error('数据块 '+name+' · '+response.status)
   const b=await response.arrayBuffer()
   return await inflate(b)
  }catch(e){err=e}
 }
 throw err
}
export async function jsonBin(n){return JSON.parse(new TextDecoder().decode(await binary(n)))}
export function decode(buf,id){
 let i=0
 const a=new DataView(buf),byte=()=>a.getUint8(i++),u=()=>{i+=2;return a.getUint16(i-2,true)},v=()=>{i+=2;return a.getInt16(i-2,true)*.25}
 const X=(id%columns)*4096-MX+2048,Z=floor(id/columns)*4096-MZ+2048,items=[]
 while(i<buf.byteLength){
  const k=byte(),b=byte(),m=u(),n=byte()
  let x=X+v(),z=Z+v(),l=x,r=x,d=z,t=z
  const count=n===255?u():n,p=new Float32Array(2*count)
  p[0]=x;p[1]=z
  for(let j=2;j<p.length;j+=2){
   let dx=a.getInt8(i++)
   if(dx===-128){x=X+v();z=Z+v()}else{x+=dx*.25;z+=a.getInt8(i++)*.25}
   p[j]=x;p[j+1]=z;l=min(l,x);r=max(r,x);d=min(d,z);t=max(t,z)
  }
  items.push({k,b,m,p,l,r,d,t,x:(l+r)/2,z:(d+t)/2})
 }
 if(region==="metro"&&+id===170)items.push(...shoreline())
 return items
}
export function cellsAround(x,z,radius){
 let ids=[]
 for(let j=max(0,floor((z-radius+MZ)/4096));j<=min(rows-1,floor((z+radius+MZ)/4096));j++)
 for(let i=max(0,floor((x-radius+MX)/4096));i<=min(columns-1,floor((x+radius+MX)/4096));i++)ids.push(i+j*columns)
 return ids
}
export function terrain(data,x,z){
 const u=max(0,min(data.w-1.001,(x-data.x)/32)),v=max(0,min(data.h-1.001,(z-data.z)/32)),i=floor(u),j=floor(v)
 const a=u-i,b=v-j,q=j*data.w+i,y=data.y,w=data.w
 return .25*(a+b<1?y[q]*(1-a-b)+a*y[q+1]+b*y[q+w]:y[q+w+1]*(a+b-1)+(1-b)*y[q+1]+(1-a)*y[q+w])
}
export function nearestSegment(x,z,row){
 let best=Infinity,q
 const p=row.p
 for(let i=2;i<p.length;i+=2){
  const a=p[i-2],b=p[i-1],dx=p[i]-a,dz=p[i+1]-b
  const t=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  const X=a+t*dx,Z=b+t*dz,d=hypot(X-x,Z-z)
  if(d<best){best=d;q={x:X,z:Z,d,yaw:Math.atan2(dx,dz),row}}
 }
 return q
}
