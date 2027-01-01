import {interiors} from './interiors.js?v=22'
import {oldTerminal,drawAirport} from './terminals.js?v=22'
import {studio} from './architecture.js?v=22'
import {california} from './california.js?v=22'
import {delta} from './szplaces.js?v=22'
import {shenzhen,hongkong} from './earth.js?v=21'
import {szMalls,laMalls} from './malls.js?v=22'
const places=shenzhen?[...delta,...szMalls]:[...california,...laMalls]
// Index the centres of the original footprints; avoid a city-wide linear
// scan at each building, and retain the stores on the SEG podium.
const byCell=new Map(),key=(x,z)=>Math.floor(x/128)*8192+Math.floor(z/128)
for(let [x,z,r] of places){
 for(let u=Math.floor((x-r)/128);u<=Math.floor((x+r)/128);u++)
  for(let v=Math.floor((z-r)/128);v<=Math.floor((z+r)/128);v++){
   const id=u*8192+v
   if(!byCell.has(id))byCell.set(id,[])
   byCell.get(id).push([x,z,r*r])
  }
}
export function replacement(x,z){
 if(!shenzhen&&oldTerminal(x,z))return -1
 if(shenzhen){
  // The old underground passages and ancillary blocks otherwise seal the plaza.
  if(Math.abs(x+14016)<80&&Math.abs(z+9264)<78)return -1
  const u=.8*(x+32625)-.6*(z+5175),v=-.6*(x+32625)-.8*(z+5175)
  if(Math.abs(u+46)<5&&Math.abs(v-110)<5)return -1
 }
 if(shenzhen&&Math.abs(x+10560)<2&&Math.abs(z+8406)<2)return 26
 if(!shenzhen&&Math.abs(x-3851)<2&&Math.abs(z+8523)<2)return -1
 if(!shenzhen&&Math.abs(x-3978)<2&&Math.abs(z+8676)<2)return -1
 if(!shenzhen&&Math.abs(x-11087)<2&&Math.abs(z-2238)<2)return -1
 if(shenzhen&&Math.abs(x+31117)<2&&Math.abs(z+7208)<2)return -1
 if(shenzhen&&Math.abs(x+31105)<2&&Math.abs(z+7205)<2)return -1
 if(shenzhen&&Math.abs(x+28123)<2&&Math.abs(z+14715)<2)return -1
 if(shenzhen&&Math.abs(x+28108)<2&&Math.abs(z+14735)<2)return -1
 return byCell.get(key(x,z))?.some(([u,v,r])=>(u-x)**2+(v-z)**2<r)?-1:0
}
export function photoSites(H,dist,local){
 interiors(H,dist,local)
 if(hongkong)return
 if(!shenzhen)drawAirport(H,dist,local)
 for(const row of places){
  const D=dist(row[0],row[1])
  if(D<(row[5]||2850))studio(row,H,D,local)
 }
}
