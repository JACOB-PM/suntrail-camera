import {signatures} from './signatures.js?v=22'
import {frame} from './frames.js?v=22'
// Landmark studies in local metres. Replace only the footprint of each subject.
// The surrounding streets, roofs and grades come from the regional database.
import {projectLL} from './earth.js?v=21'
import {quad,face,tint} from './engine.js?v=22'
import {box,bar,pole} from './losangeles.js?v=22'
const {sin,cos,abs,PI,min,max}=Math,T=PI*2
const steel=0xdce7e7,light=0xffeabc,silver=0xb2c5d1
const sites=[
 [22.53664,114.050355,42,42,'pingan'],
 [22.53474,114.05063,32,32,'south'],
 [22.517785,113.94161,38,38,'bamboo'],
 [22.545713,114.10158,34,37,'king'],
 [22.54534,114.105523,29,35,'diwang'],
 [22.54638,114.0545,222,85,'civic'],
 [22.544267,113.883055,15,14,'wheel'],
 [22.537039,113.96943,20,20,'spire'],
 [22.520744,113.94648,83,88,'bay'],
 [22.697036,114.212337,98,99,'stadium']
].map(([lat,lon,w,d,id])=>({...projectLL(lat,lon),w,d,id}))
export const signatureSite=(x,z)=>abs(x+26210)<4&&abs(z+10376)<5||sites.some(s=>abs(s.x-x)<s.w&&abs(s.z-z)<s.d)
const regular=n=>Array.from({length:n},(_,i)=>[cos(T*i/n),sin(T*i/n)])
const oct=[[1,.58],[.58,1],[-.58,1],[-1,.58],[-1,-.58],[-.58,-1],[.58,-1],[1,-.58]]
export function shenzhenLandmarks(H,dist,local){
 signatures(H,dist,local)
 for(const {x,z,id} of sites){
  const D=dist(x,z),y=H(x,z)
  if(D>(['pingan','king','diwang','bamboo'].includes(id)?14500:5400))continue
  const P=(a,h,b)=>[x+a,y+h,z+b]
  const beam=(a,b,r,c=steel,m=0)=>bar(a,b,r,c,5,r,m)
  function collider(vertices,roof){
   if(D>960)return
   const xs=vertices.map(v=>v[0]),zs=vertices.map(v=>v[2])
   local.push({x,z,l:min(...xs),r:max(...xs),d:min(...zs),t:max(...zs),k:16,p:vertices.flatMap(v=>[v[0],v[2]]),roof:y+roof})
  }
  // Use the end of each taper for collision, leaving the air beside the crown clear.
  function glass(shape,levels,col,rib,brace=false){
   let prev
   for(let [j,[h,w,d=w]] of levels.entries()){
    let ring=shape.map(([a,b])=>P(a*w,h,b*d))
    if(prev){
     collider(prev,h)
     for(let i=0;i<ring.length;i++){
      const k=(i+1)%ring.length,a=prev[i],b=prev[k],dx=b[0]-a[0],dz=b[2]-a[2]
      const br=.91+.28*(dz*.91+dx*.57)/(Math.hypot(dx,dz)||1)
      quad(a,b,ring[k],ring[i],tint(col,br*(.94+.12*j/levels.length)),abs(dx)>abs(dz)?45:35)
      if(rib&&(!brace||D<2600||i%3===0))beam(a,ring[i],rib,steel)
      if(brace&&D<2300&&j<7)beam(a,ring[(i+(j%2?1:ring.length-1))%ring.length],.35,silver)
      if(j===levels.length-1)face(ring[i],ring[k],P(0,h,0),silver)
     }
    }
    prev=ring
   }
  }
  if(id==='pingan'){
   glass(oct,[[-2,37.8],[110,37.8],[350,32],[510,27],[555,21],[586,9],[599.1,1.7]],0x5584a3,1.65)
   for(const [a,b] of oct){
    beam(P(a*27,510,b*27),P(a*1.9,599,b*1.9),.81,light,4)
    if(D<3800)for(let k of [.48,.73])beam(P(a*38*k,6,b*38*k),P(a*27*k,508,b*27*k),.51,silver)
   }
   for(let i=0;i<4;i++){
    const {P:V,slab}=frame(x,y,z,i*PI/2)
    for(let [u,v,a,b] of [[38,37.8,8,110],[37.8,32,110,350],[32,27,350,510],[27,21,510,555],[21,9,555,586]]){
     for(let s of [-1,1]){
      beam(V(.58*u*s,u+.19,a),V(.58*v*s,v+.19,b),1.16,steel)
      beam(V(.51*u*s,u+.14,a),V(.51*v*s,v+.14,b),.52,silver)
      if(D<3100)for(let j=1;j<=4;j++)beam(V(j*s*u*.1,u+.18,a),V(j*s*v*.1,v+.18,b),.17,steel)
     }
    }
    for(let s of [-1,1])for(let l of [110,337,497]){
     let w=37.8-max(0,l-110)*.025
     beam(V(.52*w*s,w+.48,l-31),V(0,w+.28,l),.62,steel)
    }
    if(D<1600){
     slab(0,38.7,.4,47,2.2,19,0x3b6572,i%2?35:45)
     slab(0,40.2,7.4,42,7.6,.8,steel)
     for(let u=-20;u<=20;u+=5)slab(u,40,0,.43,1,19,steel)
    }
   }
  }else if(id==='south'){
   glass([[1,0],[0,1],[-1,0],[0,-1]],[[-2,35],[243,35],[268,34],[286,24]],0x517894,1.3)
   for(let s of [-1,1])for(let t of [-1,1]){
    beam(P(35*s,242,0),P(0,286,24*t),.78)
    beam(P(35*s,268,0),P(0,286,24*t),.87)
   }
  }else if(id==='bamboo'){
   glass(regular(56),[[-2,36.2],[45,36.7],[125,35.6],[207,32.2],[276,27],[323,21],[361,13.4],[382,6.8],[392.5,1]],0x51889d,.38,true)
   if(D<2800)for(let j=0;j<56;j++){
    const V=(u,w,h)=>P(cos(u*T/56)*w,h,sin(u*T/56)*w)
    beam(V(j,36.8,0),V(j+(j%2?4:-4),37,45),.45)
    beam(V(j,21.4,323),V(j+(j%2?5:-5),13.6,361),.41)
    beam(V(j,13.6,361),V(j+(j%2?4:-4),6.9,382),.38)
   }
   // A low, faceted podium follows the tower's taper.
   if(D<2300)for(let i=0;i<40;i++){
    const V=(j,r,h)=>P(r*cos(j*T/40),h,r*sin(j*T/40))
    for(let j=0;j<3;j++)beam(V(i,53-j*3,6+j*5),V(i+1,53-j*3,6+j*5),.51,j===2?light:silver,j===2?4:0)
    beam(V(i,54,0),V(i+1,47,16),.54)
   }
  }else if(id==='king'){
   glass(regular(20),[[-2,29,25],[308,29,24],[375,26,24],[411,19,21],[432,11,16],[441.8,1,10]],0x598fa9,.46)
   for(let s of [-1,1])beam(P(0,307,24*s),P(0,440,11*s),1.5,steel)
  }else if(id==='diwang'){
   glass(oct,[[-2,26,29],[295,26,29],[305,21,26],[325,13,18]],0x408c8b,1.15)
   for(let s of [-1,1]){
    pole(x+s*12,y+293,z,4.5,34,steel,8,2.1)
    pole(x+s*12,y+327,z,1.4,57,silver,6,.43)
    for(let i of [-1,1])box(x+s*21,y,z+i*20,4,302,4,0xe3e0c2)
   }
  }else if(id==='civic'){
   for(let s of [-1,1]){
    const dx=128*s
    box(x+dx,y-3,z,150,40,128,0x7596a0,45)
    for(let j=-63;j<=64;j+=9)box(x+dx+j,y,z-64,2.1,39,3,steel)
    collider([P(dx-75,0,-64),P(dx+75,0,-64),P(dx+75,0,64),P(dx-75,0,64)],37)
   }
   pole(x-52,y-3,z,23,94,0xdb3929,24)
   box(x+52,y-3,z,41,94,42,0xffb518)
   for(const s of [-1,1])collider(regular(16).map(([a,b])=>P(s*52+23*a,0,23*b)),91)
   const wing=(u,v,h=0)=>P(u,63+19*(u/234)**2+6*cos(u*.023)+h,v*(90-26*(u/234)**2))
   for(let i=0;i<52;i++){
    const a=i*9-234,b=a+9
    quad(wing(a,-1),wing(a,1),wing(b,1),wing(b,-1),0x418898)
    quad(wing(a,-1),wing(b,-1),wing(b,-1,-5),wing(a,-1,-5),0x1f5468)
    beam(wing(a,-1),wing(a,1),.48,steel)
    if(D<1800)for(let k=0;k<5;k++){
     const v=-1+.4*k
     beam(wing(a,v,-4),wing(b,v+.4,-1),.18,silver)
     beam(wing(a,v,-4),wing(a,v+.4,-4),.23,steel)
    }
    beam(wing(a,-1),wing(b,-1),.86,steel)
    if(i%4===1)for(let v of [-1,1])beam(P(a,0,v*51),wing(a,v*.75,-1),1.15,silver)
    if(D<1000)local.push({l:x+a,r:x+b,d:z-90,t:z+90,k:16,skyRoof:wing(a,0)[1],p:[x+a,z-80,x+b,z-80,x+b,z+80,x+a,z+80]})
   }
  }else if(id==='wheel'){
   const C=P(0,68,0),rim=(a,r=62,o=0)=>P(cos(a)*r*.95+o*.31,68+sin(a)*r,-cos(a)*r*.31+o*.95)
   for(let i=0;i<64;i++){
    const a=T*i/64,b=a+T/64
    for(let s of [-1,1]){
     beam(rim(a,62,s*2),rim(b,62,s*2),.83,steel)
     beam(rim(a,59,-2*s),rim(b,62,s*2),.28,0x66ccff,4)
     if(!(i%2))beam(rim(a,2,s*6),rim(b,60,s*2),.148,steel)
    }
    if(i%2===0){
     const [u,h,v]=rim(a,63)
     box(u,h-1.6,v,5.5,3.2,4,0x244461)
     box(u,h+1.54,v,5.8,.61,4.3,light,4)
    }
   }
   for(let i of [-1,1])for(let j of [-1,1])beam(P(23*i,0,12*j),C,2.2)
   beam(P(0,68,-8),P(0,68,8),5)
   if(D<1600)for(let j=0;j<64;j++){
    const a=T*j/64,b=a+T/64
    for(let s of [-1,1]){
     beam(rim(a,10,s*5),rim(b,10,s*5),.63,light,4)
     beam(rim(a,63,s*2.28),rim(b,63,s*2.28),.29,j%8<4?0xffb476:0x8ddffa,4)
    }
    if(j%2===0){
     const [u,h,v]=rim(a,63)
     box(u,h-1.84,v,5.64,.42,4.11,silver)
     for(let k of [-2,0,2])box(u+k,h-1.5,v,.13,3.12,4.1,silver)
    }
   }
  }else if(id==='spire'){
   for(let i of [-1,1])for(let j of [-1,1]){
    const V=(w,h)=>P(w*i,h,w*j)
    beam(V(18,0),V(7,27),1.65,0x735546)
    beam(V(7,27),V(1.4,93),1.15,0x735546)
    beam(V(1.4,93),V(0,108),.52,light,4)
    for(let t=0;t<8;t++)beam(V(7-t*.7,27+t*8),P(-(6.3-t*.7)*i,35+t*8,(6.3-t*.7)*j),.31,0x674136)
   }
   for(let [h,w] of [[18,26],[35,15],[90,6]])box(x,y+h,z,w,1.8,w,0x966d51)
  }else{
   const bay=id==='bay',n=bay?72:40
   const ring=(i,r,h)=>P(cos(i*T/n)*(bay?116:136)*r,h+sin(i*T/n*3)*4,sin(i*T/n)*(bay?96:113)*r)
   for(let i=0;i<n;i++){
    const h=bay?38:51+(i%2)*13,j=i+1
    quad(ring(i,.92,0),ring(j,.92,0),ring(j,1,h),ring(i,1,h),0x6494a5,45)
    quad(ring(i,1,h),ring(j,1,h),ring(j,.61,40),ring(i,.61,40),i%2?0xc7dce5:steel)
    beam(ring(i,1,h),ring(j,.92,0),.93)
    if(bay&&D<1850){
     beam(ring(i,1,h),ring(i-4,.94,4),.5)
     beam(ring(i,1,h),ring(i+4,.94,4),.5)
     beam(ring(i,1,h),ring(i+6,.61,40),.33)
    }
    beam(ring(i,.61,40),ring(j,.61,40),.74,light,4)
    face(P(0,4,0),ring(i,.86,4),ring(j,.86,4),0x599c66)
    collider([ring(i,.92,0),ring(j,.92,0),ring(j,1,0),ring(i,1,0)],h)
   }
  }
 }
}

// Distant silhouettes for the western crossing and the container terminal.
// Decorative objects use the same world coordinates as the road and port.
export function waterfront(H,dist,local){
 const beam=(a,b,r,color)=>bar(a,b,r,color,5)
 for(const [lat,lon,ux,uz,s] of [[22.481,113.95120,-.58,.815,1],[22.465,113.965968,-.524,.852,-1]]){
  const {x,z}=projectLL(lat,lon)
  if(dist(x,z)>7250)continue
  const p=(u,v,h)=>[x+ux*u+uz*v,h,z+uz*u-ux*v]
  const top=p(s*23,0,126)
  for(let v of [-16,16]){
   beam(p(0,v,0),p(0,v,23),2.8,0x8e9396)
   beam(p(0,v,23),top,2.37,steel)
   for(let j=0;j<=12;j++)for(let k of [-1,1]){
    beam(p(s*(21-j*.7),v*(.061+j*.036),120-j*3.49),p(k*(202-j*12),v,10),.32,0xecf3ee)
   }
  }
  beam(p(0,-17,7),p(0,17,7),2.1,0x939799)
 }
 const quay=projectLL(22.56717,114.255)
 if(dist(quay.x,quay.z)<6650){
  const P=(a,b,h)=>[quay.x+.763*a-.646*b,h,quay.z+.646*a+.763*b]
  const red=0xca4f36
  for(let i=0;i<10;i++){
   let u=24+i*123
   for(let s of [-1,1]){
    for(let j of [8,38])beam(P(u+12*s,j,2),P(u+8*s,22,50),2,0x2e7185)
    beam(P(u+9*s,-69,49),P(u+9*s,64,49),1.85,red)
    beam(P(u+9*s,-51,50),P(u+9*s,20,79),.74,steel)
    beam(P(u+9*s,20,50),P(u+9*s,20,79),1.32,red)
    beam(P(u+9*s,20,79),P(u+9*s,61,50),.74,steel)
   }
   beam(P(u-9,20,79),P(u+9,20,79),1.12,red)
  }
  const freight=[0xb94b2c,0x3b8584,0xbd9853,0x345372,0xdcddd2]
  for(let i=0;i<69;i++)for(let j=0;j<7;j++){
   const u=i*18,b=75+j*25,[x,,z]=P(u,b,0),y=H(x,z)
   if(y<.7||(i+j*5)%11<2)continue
   const h=5+((i*7+j*11)%4)*2.5
   const corners=[[-7,-10],[7,-10],[7,10],[-7,10]].map(([a,c])=>P(u+a,b+c,y+h))
   const color=freight[(i*11+j*13)%freight.length]
   quad(...corners,tint(color,1.2))
   for(let n=0;n<4;n++){
    let a=corners[n],e=corners[(n+1)%4]
    quad(a,e,[e[0],y-.7,e[2]],[a[0],y-.7,a[2]],n%2?tint(color,.75):color)
   }
   if(dist(x,z)<640)local.push({x,z,l:x-14,r:x+14,d:z-14,t:z+14,k:16,p:corners.flatMap(v=>[v[0],v[2]]),roof:y+h})
  }
 }
 const avenue=projectLL(22.543329,114.081662)
 if(dist(avenue.x,avenue.z)<1170){
  for(let i=0;i<24;i++)for(let s of [-1,1]){
   let z=avenue.z+16.8*i,x=avenue.x-.292*i+s*9.5,y=H(x,z)
   box(x,y-.22,z,2.8,.72,6.5,0xb7a692)
   box(x,y+.45,z,2.5,.55,6.1,0x508058)
   if(i%3===1){
    pole(x,y,z,.14,8,0x687980,6)
    box(x,y+7.8,z,1.8,.29,.7,light,4)
    box(x,y+4,z+1,1.2,2.6,.11,s>0?0x13788d:0xbd4329)
   }else{
    pole(x,y,z,.19,4.2,0x796451)
    pole(x,y+3.1,z,1.9,2.1,i%2?0x397750:0x528448,9,2.7)
    pole(x,y+5.2,z,2.7,1.6,0x689647,9,.82)
   }
  }
 }
}
