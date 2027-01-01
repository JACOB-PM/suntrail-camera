import {frame} from './frames.js?v=22'
import {quad,tint} from './engine.js?v=22'
import {bar,pole,label,bush} from './losangeles.js?v=22'
const {abs,min,max,hypot,sin,cos,atan2,PI,ceil}=Math
const concrete=0xc1bdb4,steel=0xdbe0e1,glass=0x3d6b80,dark=0x192932,white=0xeff3ed,light=0xffedaf
const tones=[0x008579,0x1ebdaa,0xcb9431,0x2757b9,0x30508a]
const lift=[12,9.6,7.5,14,11]
const edge=(a,b,r,c)=>bar(a,b,r,c,4)
// Centreline interpolation is shared by rails, cars and the walkable slab.
// Keep a short easement at ground/viaduct transitions.
export function railProfiles(data,H){
 const joined=new Map(),key=(t,x,z)=>t+':'+x+':'+z
 for(const {p,type,level} of data.lines)if(level===0)for(const i of [0,p.length-2])joined.set(key(type,p[i],p[i+1]),1)
 for(const l of data.lines){
  const {p,type,level}=l
  if(level<0)continue
  const pts=[],m=p.length-2
  let length=0
  for(let j=0;j<m;j+=2){
   const x=p[j],z=p[j+1],dx=p[j+2]-x,dz=p[j+3]-z,h=hypot(dx,dz)
   if(!h)continue
   const steps=ceil(h/(level?28:13))
   for(let i=0;i<steps;i++)pts.push([x+dx*i/steps,z+dz*i/steps,length+h*i/steps])
   length+=h
  }
  pts.push([p[m],p[m+1],length])
  const start=joined.has(key(type,p[0],p[1])),end=joined.has(key(type,p[m],p[m+1]))
  for(const pt of pts){
   const [x,z,d]=pt
   pt.push(H(x,z)+.21+(level?min(lift[type],start?d*.092:99,end?(length-d)*.092:99):0))
  }
  l.pts=pts
 }
}
function pointAt(pts,d){
 let i=1
 while(i+1<pts.length&&pts[i][2]<d)i++
 let [x,z,s,y]=pts[i-1],[u,v,e,h]=pts[i],f=(d-s)/(e-s||1)
 return [x+(u-x)*f,y+(h-y)*f,z+(v-z)*f]
}
function rail(row,H,dist,local,X,Z){
 const {l,r,b,t,type:k,level,yard,pts}=row
 if(level<0||X<l-2250||X>r+2250||Z<b-2250||Z>t+2250)return 0
 const mono=k===1,tram=k===2,w=mono?1.15:tram?1.48:1.81,spacing=mono?24:32
 let count=0
 for(let j=1;j<pts.length;j++){
  let [x,z,start,y]=pts[j-1],[u,v,end,h]=pts[j],len=end-start
  let D=dist((x+u)*.5,(z+v)*.5)
  if(D>(yard?880:level?2190:1420)||len<.01)continue
  count++
  const a=atan2(v-z,u-x),{P}=frame(x,y,z,a,(h-y)/len)
  const ribbon=(f,g,c,off=0)=>quad(P(-.04,f,off),P(-.04,g,off),P(len+.04,g,off),P(len+.04,f,off),c)
  ribbon(-w,w,tram?0x689246:mono?0xe6e2db:0x756f67)
  if(level){
   const depth=mono?.9:k>=3?1.72:1.28
   for(let s of [-1,1]){
    quad(P(-.09,s*w,0),P(len+.09,s*w,0),P(len+.09,s*(w-.18),-depth),P(-.09,s*(w-.18),-depth),s>0?concrete:0xa59f98)
    if(D<520){
     const e=s*(w-.06)
     quad(P(0,e,0),P(len,e,0),P(len,e,mono?.21:.48),P(0,e,mono?.21:.48),steel)
     ribbon(e-.065,e+.065,white,mono?.21:.48)
    }
   }
   ribbon(-w+.18,w-.18,0x686869,-depth)
   for(let step=ceil((start-8)/spacing)*spacing+8;step<end;step+=spacing){
    const [a,top,b]=P(step-start,0,0),g=H(a,b)
    if(top-g<2)continue
    pole(a,g-1,b,mono?.54:.93,top-g-.42,0xb5b1a9,6)
    if(D<830)pole(a,top-2.07,b,mono?.57:.94,1.18,concrete,6,w)
   }
   if(D<650)local.push({k:9,b:32,m:0,p:[x,z,u,v],levels:[y,h],l:min(x,u),r:max(x,u),d:min(z,v),t:max(z,v)})
  }
  if(tram&&!level&&D<418)for(let s of [-1,1])ribbon(s*1.38,s*1.51,0xd1cfc2,.067)
  if(D<720)for(let s of [-1,1]){
   const e=(mono?.65:.7175)*s
   ribbon(e-.09,e+.09,dark,.042)
   ribbon(e-.05,e+.05,mono?0x82abad:0xe5e3d7,.068)
  }
  if(!mono&&!tram&&D<88)for(let a=ceil(start/.78)*.78-start;a<len;a+=.78)
   quad(P(a,-1.16,.023),P(a,1.16,.023),P(a+.21,1.16,.023),P(a+.21,-1.16,.023),0xbcb7a8)
  if(k>=3&&!yard&&D<415){
   edge(P(0,0,5.64),P(len,0,5.64),.029,dark)
   edge(P(0,0,6.85),P(len,0,6.85),.028,0x4e5554)
   for(let a=ceil((start-3)/48)*48+3-start;a<len;a+=48){
    edge(P(a,2.44,-.6),P(a,2.44,7.42),.14,0x787f80)
    edge(P(a,2.44,6.85),P(a,-.34,6.85),.083,0x454d52)
    edge(P(a,2.44,5),P(a,0,6.84),.063,steel)
   }
  }
 }
 return count
}
// Parked rolling stock. Fit the chord of each separate car to its own track.
function train(pts,x,z,k,D,color){
 const L=[21,9.1,8.35,23.6,24][k],W=[1.47,1.16,1.31,1.62,1.65][k],H=[3.85,3.28,3.36,3.98,4][k],n=[6,3,4,4,6][k]
 let best=1e9,s=0
 for(let i=1;i<pts.length;i++){
  let [u,v,d]=pts[i-1],[p,q,l]=pts[i],f=max(0,min(1,((x-u)*(p-u)+(z-v)*(q-v))/(l-d)**2))
  let r=hypot(x-u-(p-u)*f,z-v-(q-v)*f)
  if(r<best){best=r;s=d+(l-d)*f}
 }
 const total=pts.at(-1)[2]
 let start=max(0,min(total-L*n,s-L*n*.28))
 for(let i=0;i<n&&start+(i+1)*L<=total+.1;i++){
  const j=start+i*L,A=pointAt(pts,j+.065),B=pointAt(pts,j+L-.065)
  let [a,b,c]=A,dx=B[0]-a,dz=B[2]-c,len=hypot(dx,dz)
  if(len<L*.84)continue
  const {P,slab}=frame(a,b,c,atan2(dz,dx),(B[1]-b)/len)
  const nose=k>=3?3.5:k===2?1.48:k===1?1.21:.74
  const f=i?0:nose,e=i===n-1?len-nose:len
  const band=(s,l,r,y,h,o,col,m=0)=>quad(P(l,s*o,y),P(r,s*o,y),P(r,s*o,h),P(l,s*o,h),col,m)
  slab((f+e)/2,0,.35,e-f,W*2,H-.54,white)
  slab((f+e)/2,0,H-.2,e-f,1.79*W,.18,steel)
  slab(len/2,0,.11,len-.68,1.52*W,.29,dark)
  if(i)slab(0,0,.54,.24,1.79*W,H-1,0x344045)
  for(const s of [-1,1]){
   band(s,f,e,1.28,H-.48,W+.02,dark)
   band(s,f,e,.85,1.32,W+.042,color)
   if(k===1)band(s,f,e,.61,.8,W+.03,0xb6cc44)
   const num=k===1||k===2?3:9
   for(let j=0;j<num;j++){
    let l=f+(e-f)*j/num,r=f+(e-f)*(j+1)/num
    band(s,l+.11,r-.11,1.52,H-.57,W+.034,j%3===1?0x305164:0x223a4c)
    if(D<228){
     band(s,l+.16,r-.12,H-.84,H-.68,W+.039,0x5f8189)
     if((k<3?j%3===1:j===0||j===num-1)){
      for(let h of [l+.04,(l+r)/2,r-.04])band(s,h-.035,h+.035,.46,H-.39,W+.051,0x778280)
      band(s,l+.08,r-.08,.48,.56,W+.061,0x788180)
     }
    }
   }
  }
  if(D<230)for(let u of [len*.23,len*.75])slab(u,0,H,1.8,1.59,.2,0x96a1a2)
  for(let t of [-1,1]){
   if(t<0?i>0:i!==n-1)continue
   const N=(u,v,h)=>P(t<0?u:len-u,v,h)
   let last
   for(const [h,o,w] of [[.35,.36,.77],[.8,.03,.93],[1.25,0,.93],[H-.6,nose*.54,.83],[H-.19,nose,.72]]){
    let ring=[N(nose,-W,h),N(o,-w*W,h),N(o,w*W,h),N(nose,W,h)]
    if(last)for(let j=0;j<3;j++)quad(last[j],last[j+1],ring[j+1],ring[j],h===1.25?color:h===H-.6?0x112736:white)
    last=ring
   }
   quad(...last,steel)
   if(D<325){
    const W=(v,g)=>N(nose*.54*g-.03,v,1.25+(H-1.85)*g)
    quad(W(-.85,.12),W(.85,.12),W(.78,.84),W(-.78,.84),0x223e52)
    quad(W(-.69,.69),W(.68,.69),W(.62,.81),W(-.63,.81),0x50778b)
    quad(W(-.42,.88),W(.42,.88),W(.42,.94),W(-.42,.94),0xf3ad51,4)
    for(const f of [-1,1]){
     quad(N(-.06,f*.73,.61),N(0,f*.94,.69),N(-.06,f*.91,1.24),N(-.06,f*.78,1.24),dark)
    }
   }
   for(let v of [-.57,.57])quad(N(-.03,v-.17,.91),N(-.03,v+.17,.91),N(-.03,v+.17,1.11),N(-.03,v-.17,1.11),t<0?0xf75038:light,4)
  }
 }
}
function station(stop,row,H,D,local){
 const [name,k,x,z,a,level,route,,s]=stop
 const tram=k===2,mono=k===1,wide=k>=3,span=[121,42,35,174,207][k],w=[4.8,3.7,2.65,6.5,8][k]
 const y=H(x,z)+.21+(level?lift[k]:0),v=s*(w/2+(mono?1.38:tram?1.49:1.82)),e=v+w*s/2,h=tram?.27:mono?.72:1.1
 const {slab,P,sign,roof}=frame(x,y,z,a)
 const color=k===0&&route.includes('4号线')?0xb22d42:tones[k]
 if(name!=='深圳北'||k!==4){
  slab(0,v,h-(level?1.9:.56),span,w,level?1.9:.56,concrete)
  slab(0,v-s*(w/2-.26),h,span,.26,.033,0xffcf5b)
  if(level){
   for(let j=-span/2+6;j<span/2;j+=17){
    const [u,,b]=P(j,v,0),g=H(u,b)
    pole(u,g-1,b,.94,y-g+1,0xb6b6af,6)
   }
   slab(0,e,h,span,.11,1.24,glass)
   slab(0,e,h+1.24,span,.14,.1,steel)
   if(D<650)roof(local,0,v,h,span,w)
  }
  const height=tram?3.45:mono?4.95:wide?7.88:5.92,R=span*(wide?.92:.78)
  slab(0,v,height,R,w+1.3,.32,steel)
  slab(0,e+.65*s,height-.26,R,.16,.36,color)
  if(D<650)roof(local,0,v,height+.32,R,w+1)
  for(let i=-R/2+2;i<R/2;i+=tram?6:9){
   slab(i,v+.23*s*w,h,.2,.24,height-h,white)
   if(D<310){
    edge(P(i,v+.23*s*w,height-1.18),P(i,v-w*.48*s,height),.09,white)
    slab(i,v,height-.2,.18,w+1,.22,concrete)
   }
  }
  if(!tram&&D<540){
   slab(0,e,height-2.5,R,.1,2.16,glass)
   for(let u=-R/2;u<=R/2;u+=3.6)slab(u,e,height-2.5,.11,.21,2.22,white)
   // Stair flight, clear undercroft, landable canopy.
   if(level){
    const o=e+s*1.7
    for(let i=0;i<26;i++)slab(i*.85-12,o,h-(h+lift[k])*(i+1)/26-.36,1,3,.58,concrete)
    for(let f of [-1,1])edge(P(-12,o+f*1.47,h+1),P(10,o+f*1.47,1-lift[k]),.12,steel)
   }
  }
  if(D<425){
   if(tram){
    for(let u=-span*.43;u<span*.44;u+=3.4){
     const b=e+s*.38
     slab(u,b,.15,3.32,.47,.55,0x4d8045)
     if(D<118)slab(u,b,.72,3.1,.36,.13,0xc85e5c)
    }
    for(let j of [-1,1]){
     slab(j*10,v,.78,3,.59,.14,0x987152)
     slab(j*10,v+s*.25,.91,3,.13,.65,0x997152)
    }
   }
   const title=name+'站',uH=tram?.58:mono?.98:1.52
   slab(0,e+.72*s,height+.09,title.length*uH*1.28,.27,1.46*uH,wide?white:color)
   sign(title,0,e+.89*s,height+.09+uH*.74,uH,wide?0xc5432f:white,wide?0:4)
   // The inner sign faces the rails. Keep its baseline readable from a passing train.
   const back=frame(...P(0,e+.55*s,height+.09+uH*.74),a+(s===1?PI:0))
   back.sign(title,0,.029,0,uH,wide?0xc5432f:white,wide?0:4)
   if(mono||tram){
    for(let i=-span*.72;i<=span*.72;i+=3.2){
     const [X,,Z]=P(i,e+s*4.5,0),Y=H(X,Z)
     if(mono){
      bush(X,Y-.26,Z,1.57,0x4f7b43)
      if(i%12<2&&i%12>-2){
       pole(X,Y-.14,Z,.16,4.6,0x68563d,6)
       bush(X,Y+3.08,Z,2.13,0x479355);bush(X-.8,Y+4.18,Z+.3,1.7,0x769743)
      }
     }else if(D<120)bush(X,Y-.2,Z,.78,0x619249)
    }
   }
   if(D<145){
    slab(0,v,h+1.4,6,.16,1.15,color)
    for(const q of [-1,1])sign(name,0,v+q*.1,h+1.99,.76,white)
   }
  }
 }
 if(D<670)train(row.pts,x,z,k,D,color)
}
function entry([x,z,ref,name,a],H,D){
 const {P,slab,sign}=frame(x,H(x,z),z,a)
 slab(-3,0,-.12,8.4,4.45,.26,0x8f9697)
 slab(-3,0,3.23,8.5,4.94,.21,steel)
 slab(-3,0,3.09,8.5,4.88,.15,0x058471)
 for(let s of [-1,1]){
  slab(-3,s*2,0,7.9,.14,1,0xaab8b8)
  slab(-4.7,s*2,.94,4.7,.1,2.17,glass)
  for(let i=-7;i<=1;i+=2)slab(i,s*2,.5,.13,.19,2.69,steel)
 }
 slab(-7,0,0,.13,4,3.2,0x3d6376)
 slab(1.26,0,2.44,.18,4.81,.81,0x007d6b)
 if(D<116){
  const R=frame(...P(1.38,0,2.88),a+PI/2)
  R.sign(name,-.4,.04,0,min(.54,3.2/name.length),white)
  label(ref||'M',...P(1.45,-1.81,2.65),.41,light,a+PI/2)
  for(let j=0;j<8;j++)slab(.32-j*.68,0,.16,.18,3.77,.03,0x364755)
  slab(1.6,2.66,0,.48,.48,4.6,0x006857)
  slab(1.6,2.66,3.7,.68,.68,1,0x008675)
  label('M',...P(1.6,3.02,3.94),.5,white,a)
 }
}
export function transit(data,H,dist,local,X,Z,stats){
 let rails=0,stops=0,entries=0
 for(const row of data.lines)rails+=rail(row,H,dist,local,X,Z)
 for(const q of data.stops){
  const D=dist(q[2],q[3])
  if(q[5]<0||D>1160)continue
  station(q,data.lines[q[7]],H,D,local);stops++
 }
 for(const q of data.entries){
  const D=dist(q[0],q[1])
  if(D>326)continue
  entry(q,H,D);entries++
 }
 Object.assign(stats,{rails,stops,entries})
}
