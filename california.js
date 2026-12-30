import {panel} from './malls.js?v=19'
import {quad,face,tint} from './engine.js?v=14'
import {bar,oval,pole} from './losangeles.js?v=14'
import {T,pearl,steel,ink,glass,gold} from './architecture.js?v=14'
import {sofi,forum,dome} from './hollywoodpark.js?v=14'
const {PI,sin,cos,sqrt,max,min,abs,hypot}=Math
const sand=0xf3e0bc,red=0xb73626,green=0x266257
export const california=[
 [3789,-8496,9,0,sofi,5200],[3515,-7962,8,0,forum,3400],[3486,-9565,8,PI,dome,3400],
 [-2079,-9523,7,0,theme,3600],[4950,8115,8,0,capitol,3900],[3602,7990,5,.013,cinema],
 [11594,2344,26,0,bank,14500],[11042,2246,9,-.635,wilshire,14500],
 [12020,2813,6,-.59,concert],[11947,2721,6,-.59,broad],[12670,2636,7,-.59,hall,7000],
 [13208,2905,8,-1.19,union],[10446,1450,31,-.634,arena,4400],[8515,-1771,12,0,coliseum,4500],
 [-1915,4039,8,PI,wilshireHotel],[-3132,5708,9,.28,pinkHotel],[3792,9181,8,-.29,bowl],
 [12096,2322,29,-.6,market],[-8272,5072,7,-.27,getty],[-10800,-2264,0,.69,pier],
 [2075,4656,0,0,grove]
]
function theme({P,ring,hit,near,tree,beam}){
 hit(ring(0,0,-2,6.7,6.7,24,0x998977,45),22)
 for(let i=0;i<2;i++){
  const point=(t,j,h=0)=>{
   const a=(t-.5)*PI,u=48*sin(a),v=j*(11-7*cos(a))
   return i?P(u,v,41*cos(a)-.5+h):P(v,u,41*cos(a)-.5+h)
  }
  for(let j of [-1,1])for(let l=0;l<36;l++){
   const t=l/36,b=(l+1)/36
   quad(point(t,j),point(b,j),point(b,j,-2.7),point(t,j,-2.7),pearl)
   if(j>0)for(let h of [0,-2.7])quad(point(t,j,h),point(b,j,h),point(b,-j,h),point(t,-j,h),h?0x95a5ad:pearl)
  }
 }
 for(let i=0;i<5;i++)ring(0,0,16+i*1.55,12+i*2,12+i*2,1.55,[ink,steel,glass,glass,pearl][i],i===2?45:0,14+i*2,14+i*2)
 ring(0,0,23.75,22,22,.45,0x81ecfd,4)
 ring(0,0,24.2,22,22,2.9,pearl,0,9,9)
 ring(0,0,2,42,42,.73,0xbdb9ae,0,42,42,64,false)
 if(near)for(let a=0;a<T;a+=T/42){
  beam([42*cos(a),42*sin(a),-.6],[42*cos(a),42*sin(a),2.3],.28,pearl)
  beam([16*cos(a),16*sin(a),19],[20*cos(a),20*sin(a),23.6],.09,pearl)
  if(cos(a*7)>.93)tree(51*cos(a),51*sin(a),10)
 }
}
function capitol({P,solid,hit,ring,beam,near,text,slab}){
 solid(0,4,-2,33,46,7,sand,46)
 hit(ring(0,0,5,13.65,13.65,39,0x365268,45),44)
 for(let i=0;i<=12;i++){
  const h=5+i*3.29
  ring(0,0,h,15,15,.46,pearl,0,15,15,48,false)
  ring(0,0,h+.46,13.9,13.9,.76,0xd9d2c8,0,13.9,13.9,48,false)
 }
 if(near)for(let i=0;i<48;i++){
  const a=T*i/48,u=13.8*cos(a),v=13.8*sin(a)
  beam([u,v,4],[u,v,45],.1,sand)
 }
 ring(0,0,45,10.3,10.3,2.3,sand)
 beam([0,0,47],[0,0,71],1.16,steel,0,.17)
 oval(...P(0,0,71),.31,.46,.31,red)
 for(let i of [-1,1]){
  slab(0,12*i,45.5,21,.25,2.5,ink)
  text('CAPITOL RECORDS',0,12.2*i,46,1.35,pearl,4,i<0?PI:0)
 }
}
function cinema({slab,P,solid,tree,beam,line,text,arcades,near}){
 solid(0,-8,-2,43,60,20,0xe7dad0)
 slab(0,24,0,19,8,16,0x783424)
 for(let j of [-1,1]){
  slab(16*j,24,-1,11,9,18,0xefe2cd)
  arcades(9,28.56,5.8,1,sand,j*16)
  for(let u of [10.5,20.4]){
   beam([u*j,28.5,0],[u*j,28.5,20],.6,0x866444,0,.43)
   beam([u*j,28.5,20],[u*j,28.5,23],.52,gold,0,.05)
  }
  slab(12.25*j,28.7,7.3,2,.3,8.7,red)
  for(let [i,l] of [...'TCL'].entries())text(l,12.25*j,28.9,13.2-i*2.15,1.38,pearl)
  slab(j*16.3,28.7,6.8,5.9,.28,3.55,0x203054)
  for(let u of [7.2,8.65])beam([j*u,30,0],[j*u,30,15],.52,red)
  tree(25*j,36,15)
 }
 slab(0,28.21,0,11,.46,7,ink)
 for(let i=-3;i<=3;i++)slab(i*1.55,28.54,0,.13,.15,6.4,gold)
 slab(0,28.8,7.6,11,.24,2,0x233432)
 text('CHINESE',0,29,8.05,1.27,gold)
 const eave=(s,t)=>P(s*(10-6*t),31.4-5*t+1.4*cos(PI*t),14+12*t+2.9*s**6*(1-t*.5))
 for(let j=0;j<8;j++)for(let i=-16;i<16;i++){
  let a=i/16,b=a+1/16,c=j/8,d=c+1/8
  quad(eave(a,c),eave(b,c),eave(b,d),eave(a,d),tint(0x698273,1.18-j*.045))
  if(near)bar(eave(a,c),eave(a,d),.071,0xacaf8c,4)
 }
 for(let i of [0,.25,.5,.75,1])line(t=>eave(t*2-1,i),32,.16,gold)
 for(let j of [-1,1])beam([j*4,25,25],[j*4,25,28],.17,gold)
 if(!near)return
 // Two lines of brass stanchions and velvet swags lead to the forecourt.
 for(let s of [-1,1])for(let j=0;j<7;j++){
  const x=s*4.4,v=17+j*2.75
  beam([x,v,0],[x,v,1.36],.073,gold)
  oval(...P(x,v,1.41),.125,.125,.125,gold,6)
  if(j<6)line(t=>P(x,v+t*2.75,1.23-.43*sin(t*PI)),9,.055,red)
 }
 for(let i=-9;i<=9;i++){
  const x=i*2.34
  slab(x,36.8,.14,2.33,2.6,.12,0x4b4241)
  for(let j=0;j<10;j++){
   const p=k=>P(x+sin(T*k/10)*(k%2?.39:.88),36.8-cos(T*k/10)*(k%2?.39:.88),.28)
   face(p(j),p(j+1),P(x,36.8,.28),0xf3a78e)
  }
 }
}
function bank({P,ring,hit,slab,beam,near,text,D}){
 const levels=[[0,191,29],[191,233,25],[233,255,22],[255,278,20],[278,299,16],[299,307,14]]
 for(let [a,b,r] of levels){
  let outline=ring(0,0,a-1,r,r,b-a+1,0xb8b5a9,47,r,r,40)
  if(a===0)hit(outline,b)
  if(a===278)hit(outline,310)
  ring(0,0,b-1.6,r+.45,r+.45,1.7,a>255?pearl:0xd8d2c7,a>255?4:0)
  if(D<3500)for(let i=0;i<24;i++){
   const u=r*cos(T*i/24),v=r*sin(T*i/24)
   beam([u,v,a],[u,v,b],i%6?.26:1.21,pearl)
  }
 }
 ring(0,0,307,12,12,3,steel)
 if(D<4500)for(let j=0;j<24;j++){
  const top=(i,h,r)=>[r*cos(T*i/24),r*sin(T*i/24),h]
  beam(top(j,278,16.6),top(j,297,16.6),.32,j%2?steel:0xffbd68,j%2?0:4)
  beam(top(j,308,13.4),top(j+1,308,13.4),.35,0x88dcff,4)
 }
 for(let i of [-1,1]){slab(0,16*i,283,19,.5,5.7,0x2e4669);text('US BANK',0,16.4*i,284,2.9,pearl,4,i<0?PI:0)}
}
function wilshire({P,ring,hit,solid,beam,line,D}){
 solid(0,0,-2,111,74,27,0x7d848a,47)
 hit(ring(14,0,25,43,23,240,0x3c697e,45,41,22,48),266)
 const sail=(t,j)=>P(14-41*cos(t*PI),j*21.6*sin(t*PI),292-27*t+8*sin(t*PI))
 for(let j of [-1,1]){
  for(let i=0;i<32;i++){
   const a=sail(i/32,j),b=sail((i+1)/32,j),low=([x,y,z])=>[x,P(0,0,264)[1],z]
   quad(low(a),low(b),b,a,0x7daac1,51)
   if(D<3900)bar(low(a),a,.22,steel,4)
  }
  line(t=>sail(t,j),32,.69,0x8ce7ff,4)
 }
 beam([-26,0,259],[-26,0,335.3],1.13,pearl,0,.14)
 for(let j of [-1,1])beam([-26,j*2,255],[-26,j*2,294],.29,0x93efff,4)
}
function concert({P,slab,solid,line,tree,text,near}){
 solid(0,0,-4,85,65,30,0x83878b)
 slab(0,31,0,80,13,10,ink,45)
 // Ruled surfaces with independent twist, flare and curved top edges.
 const sails=[[-31,-15,37,42,-.34,13],[3,-13,51,50,.25,8],[35,-4,32,39,-.64,9],[-21,10,37,39,.49,14],[12,9,34,45,-.35,13],[36,20,28,27,.51,7],[-35,29,25,22,.32,9],[-6,32,42,24,-.21,8],[18,34,22,19,-.8,6]]
 for(let [u,v,w,h,rot,flare] of sails){
  const panel=(s,t,back=0)=>{
   let a=(s-.5)*1.94+rot+.4*t,b=w*.61*(.69+.31*t),z=4+t*(h+7*(s-.5)+5*sin(PI*s+rot*4)-4)
   return P(u+b*sin(a)+t*rot*9,v+b*(cos(a)-.46)+flare*t*t-back,z)
  }
  for(let i=0;i<14;i++)for(let j=0;j<6;j++){
   const a=i/14,b=(i+1)/14,c=j/6,d=c+1/6
   quad(panel(a,c),panel(b,c),panel(b,d),panel(a,d),tint(0xc1c9cd,.93+.22*sin(a*5+rot*4+d)),50)
   if(i===0||i===13){
    const e=i?b:a
    quad(panel(e,c),panel(e,d),panel(e,d,17),panel(e,c,17),0x87949e,50)
   }
   if(j===5)quad(panel(a,d),panel(b,d),panel(b,d,17),panel(a,d,17),0xadb8be,50)
  }
  if(near)line(t=>panel(t,1),14,.12,pearl)
 }
 if(near){
  slab(0,56,-1,80,11,1.31,0xc5b7a7,39)
  for(let i=-4;i<=4;i++)tree(i*10,60,12+i%3)
  slab(0,46,2.6,44,.6,3.21,ink)
  text('WALT DISNEY CONCERT HALL',0,46.4,3.28,1.58,pearl)
 }
}
function broad({P,slab,solid,near,tree,text}){
 solid(0,0,-3,56,51,29,0x32515f,45)
 const m=near?25:13
 for(let k=0;k<4;k++){
  const a=PI*k/2
  const pt=(i,j,t=0)=>{
   const u=(i/m-.5)*60,v=29.8+t-3.6*max(0,1-((i/m-.33)**2*30+(j/9-.52)**2*9))*(!k?1:0)
   const lift=max(0,abs(u)-12)*.5
   return P(u*cos(a)+v*sin(a),v*cos(a)-u*sin(a),lift+(27-lift)*j/9)
  }
  for(let i=0;i<m;i++)for(let j=0;j<9;j++){
   const p=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)]
   const q=[pt(i+.35,j+.15,-.58),pt(i+.91,j+.25,-.7),pt(i+.65,j+.91,-.58),pt(i+.09,j+.75,-.7)]
   for(let b=0;b<4;b++)quad(p[b],p[(b+1)%4],q[(b+1)%4],q[b],[pearl,0xc7cfce,0xa2afb3,0xf8f6e9][b])
  }
 }
 slab(0,0,26,59,59,1,pearl)
 if(near){text('THE BROAD',16,30,2.5,1.2,pearl);for(let i=-2;i<=2;i++)tree(12*i,35,12)}
}
function hall({slab,solid,near,arcades,beam}){
 for(let [w,d,h,H] of [[45,73,-3,27],[39,60,24,10],[26,26,34,85],[22,22,119,5],[18,18,124,4],[12,12,128,4],[7,7,132,4]])solid(0,0,h,w,d,H,sand,h<119?46:0)
 for(let i of [-1,1])for(let j=-3;j<=3;j++){
  slab(13.25*i,j*4,32,1,1.6,88,pearl)
  slab(j*4,13.25*i,32,1.6,1,88,pearl)
 }
 if(near)arcades(40,36.7,14,7,sand)
 beam([0,0,136],[0,0,142],.28,steel)
}
function union({P,solid,slab,tree,beam,arcades,near}){
 solid(0,0,-3,124,31,16,0xffe7bd)
 slab(0,0,13,126,33,1.8,0xa85d42)
 solid(-4,2,12,39,29,11,sand)
 arcades(33,17,20,3,sand,-4)
 for(let j of [-1,1])arcades(29,15.6,8,6,sand,j*45)
 solid(23,9,0,13,16,38,0xffeac2)
 slab(23,9,38,14.5,17,1.6,0xac5938)
 for(let j of [-1,1])slab(23+j*5.9,17.2,0,.7,1,37,sand)
 for(let i=0;i<12;i++){
  const a=T*i/12,pt=r=>[23+r*sin(a),17.3,30+r*cos(a)]
  beam(pt(2.41),pt(3.12),.13,ink)
 }
 beam([23,17.4,30],[24.6,17.4,30.5],.13,ink)
 beam([23,17.4,30],[22.2,17.4,32.3],.13,ink)
 if(near)for(let i=-6;i<=6;i++)if(abs(i)>1)tree(i*9,25,16+cos(i*5)*4)
}
function arena({P,hit,ring,slab,beam,text,near}){
 hit(ring(0,0,-3,91,66,34,0x577489,45,99,74),31)
 for(let k=0;k<4;k++)ring(0,0,27+k*2,99,74,.83,k===1?red:pearl,k===1?4:0,99,74,48,false)
 ring(0,0,34,98,73,6,0xcdc5b9,0,79,54)
 ring(0,0,40,79,54,6,0xb0b5b7,0,23,27)
 if(near)for(let i=0;i<48;i++){
  const a=T*i/48
  beam([95*cos(a),69*sin(a),0],[99*cos(a),74*sin(a),32],.83,pearl)
  beam([97*cos(a),73*sin(a),34],[23*cos(a),27*sin(a),46.3],.28,pearl)
 }
 for(let s of [-1,1]){
  slab(0,s*74,19,65,1,8,ink)
  text('CRYPTO.COM ARENA',0,75*s,21,4.2,pearl,4,s<0?PI:0)
 }
}
function coliseum({P,ring,slab,near,beam,tree,hit}){
 slab(0,0,-.5,160,84,1,0x4c8852)
 for(let i=-5;i<=5;i++)slab(i*9.14,0,.5,.24,49,.03,pearl)
 for(let s of [-1,1]){
  slab(s*51,0,.5,9,49,.04,red)
  for(let j of [-1,1])beam([s*55,j*3,3],[s*55,j*3,13],.18,gold)
  beam([s*55,-3,3],[s*55,3,3],.17,gold)
 }
 ring(0,0,-3,178,119,36,0xb8a997,0,183,122,72,false)
 const n=near?48:10
 for(let i=0;i<n;i++){
  const w=95+i*88/n,d=55+i*67/n
  ring(0,0,.6+i*32/n,w,d,32/n,i%n===0||i===n/2?pearl:i%2?0xb64435:0x91372d,0,w+88/n,d+67/n,72,false)
 }
 for(let i=0;i<48;i++){
  const a=i*T/48,c=cos(a),s=sin(a)
  beam([95*c,55*s,1],[183*c,122*s,33.3],.68,0xdad2ba)
  if(i%6===3){
   beam([181*c,120*s,31],[181*c,120*s,49],.75,steel)
   slab(181*c,120*s,48,16,2,3.6,pearl,4)
  }
 }
 for(let i=-4;i<=4;i++){
  const h=46-abs(i)*5
  slab(155,i*12,2,14,2,h,sand)
  if(i!==4)slab(155,i*12+6,h-2,14,12,4,sand)
 }
 beam([155,0,44],[155,0,56],1.4,0x71624d,0,3.2)
 if(near)for(let i=-4;i<=4;i++)tree(190,i*16,12)
}
function wilshireHotel({slab,solid,arcades,tree,near,text}){
 solid(0,-7,-2,74,100,40,0xe5d4bc,46)
 for(let i of [-1,1]){
  solid(i*28,39,0,18,36,44,sand,46)
  slab(i*28,39,44,19,37,2.6,0x637773)
  for(let j of [9,15,32,41])slab(i*28,39,j,19,37,.54,pearl)
  arcades(17,57,8,3,sand,i*28)
 }
 for(let h of [9,14.5,29,36])slab(0,-7,h,76,102,.72,sand)
 arcades(37,43.1,8,7,sand)
 slab(0,49,5,23,12,.77,green)
 text('BEVERLY WILSHIRE',0,55.13,5.17,.87,gold)
 if(near)for(let s of [-1,1])for(let i=0;i<3;i++)tree(s*(14+i*10),60,16+i*2.5)
}
function pinkHotel({P,slab,solid,tree,ring,text,near}){
 for(let i=-1;i<=1;i++){
  const v=i===0?0:9
  solid(i*44,v,-3,44,67,24,0xe4aca1,46)
  slab(i*44,v,21,45,68,1.8,0xb45236)
 }
 for(let i=-8;i<=8;i++)slab(i*7,46,3,5.3,8,.77,i%2?green:pearl)
 slab(0,48,4,30,.7,5,0xe9c8ad)
 text('BEVERLY HILLS HOTEL',0,48.46,5.3,1.57,green,0)
 if(near)for(let i=-6;i<=6;i++)if(i)tree(i*10,54,13+sin(i)*4)
}
function bowl({P,slab,line,near,beam}){
 slab(0,0,-4,64,47,6,0x423b3c)
 for(let k=0;k<6;k++){
  const arc=t=>P((30-k*2)*cos(t*PI),19-5*k,2+(24-k*2)*sin(t*PI))
  line(arc,36,1.05,pearl)
  for(let i=0;i<36;i++){
   const a=arc(i/36),b=arc((i+1)/36),depth=p=>[p[0]+1.51,p[1]-1,p[2]+4.94]
   quad(a,b,depth(b),depth(a),k%2?0x929ea4:0xabb8c2)
   if(k===5)face(a,b,P(0,-7,2),ink)
  }
 }
 for(let j=0;j<32;j++)for(let i=-8;i<8;i++){
  const q=(u,v)=>P((45+v*2.86)*sin(u*.072),-5+(44+v*2.86)*cos(u*.072),2+v*.83)
  quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),i%4===0?0xa69e87:j%2?0x554c43:0x856954)
 }
}
function market(f){
 const {P,slab,solid,arcades,text,near}=f
 for(let i=-2;i<=2;i++){
  panel(f,i*9.6,18.64,2.93,7.85,1.47,[69,68,70,71,69][i+2])
  for(let s of [-1,1])panel(f,i*9.6+s*2.04,18.63,.39,2.46,2.4,i%2?92:100)
 }
 solid(0,0,-2,52,36,29,0xa4937c,46)
 arcades(48,18,8,5,sand)
 slab(0,20,6,52,5,.6,0x423633)
 slab(0,22.6,6.6,48,.3,3.7,ink)
 text('GRAND CENTRAL MARKET',0,22.9,7.42,2.15,0xff6437)
 if(near)for(let i=-7;i<=7;i++){slab(i*3.1,22,1,1.64,1,.13,0xc68b4e);slab(i*3.1,22,0,.18,.18,1,ink)}
}
function getty({P,slab,solid,ring,tree,near,beam}){
 solid(0,0,-4,44,58,24,0xe9dfc7)
 ring(-12,22,-4,18,18,22,0xe3d3bc)
 for(let j=0;j<3;j++){
  slab(0,0,j*6+2,45,60,2,0x588091,45)
  slab(0,0,j*6+4,46,61,.53,pearl)
 }
 for(let i=-9;i<=9;i++)slab(i*2.24,1,20,.74,58,1.25,pearl)
 if(near)for(let i=0;i<6;i++)tree(i*6-13,45,9)
}
function pier({slab,beam,text,tree,P,line,near}){
 if(near)for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   const v=j*11+6,u=7.6*s
   beam([u,v,-3],[u,v,7.1],.13,ink)
   slab(u,v,6.22,1.4,.55,.65,s>0?red:0x21558b)
   slab(u,v,6.1,1.26,.53,.2,gold,4)
   if(j<5){
    const pt=t=>P(u,v+11*t,6-.89*sin(PI*t))
    line(pt,10,.035,ink)
    for(let k=1;k<=6;k++)oval(...pt(k/7),.125,.18,.125,0xffbd76,6,4)
   }
  }
 }
 for(let i of [-1,1]){slab(6*i,0,-2,1,1,10,0x244b85);slab(i*6,0,7,1.5,1.5,1.3,0x63d6ff,4)}
 slab(0,0,5.4,13,.6,2.61,0x21558b)
 text('SANTA MONICA',0,.34,6.86,.96,pearl)
 text('YACHT HARBOR',0,.34,5.76,.74,gold)
 for(let i=-6;i<=6;i++)slab(i,0,8,.94,.42,.18,0x74e5ff,4)
}
function grove({P,ring,tree,near,line,text,slab}){
 ring(0,0,-.5,12,6,1.2,sand)
 ring(0,0,.71,11.6,5.8,.08,0x327887,8)
 if(near)for(let i=-8;i<=8;i++){
  for(let j of [-1,1])line(t=>P(1.29*i,j*4*(1-t),.78+(20-abs(i))*t*(1-t)),10,.08,0xe5faff,4)
  if(i%3===0)tree(i*6,-9,12)
 }
 slab(0,7,0,16,.4,2,green)
 text('THE GROVE',0,7.3,.39,1.25,gold)
}
