// Region-specific details and infill. Decorative pieces share the city's
// normal light, focus, collision, map and aerial-clearance passes.
import {quad,face,rand,tint,blend} from './engine.js?v=12'
import {avenues,streets,lake,canal,loopRoad,ridgeRoad,freeway,bridgeHeight,footprints} from './layout.js?v=12'
const {cos,sin,PI,abs,max,min,sqrt,hypot,floor}=Math,T=PI*2
const both=[-1,1],R=(a,b)=>a+(b-a)*rand(),pick=a=>a[floor(rand()*a.length)]
const pine=0x416548,paper=0xfff3d9,night=0x253341,coral=0xde5537,sun=0xffce70,blue=0x468592,metal=0x818589,wood=0xa56d43
const carColors=[0xfff1dd,0x327e9f,0xe4a243,0x485163,0xcd493d,0x7bbbb3,0x9c9a97]
const stucco=[0xcfa583,0x94b8b3,0xeccca0,0xcd8c6c,0xb9c6c4,0xffddac]
export function districts(kit){
 const {bar,pole,oval,rect,box,block,bush,label,palm,streak,lantern,hills,cityGround,obstacles}=kit
 const panel=(x,y,z,w,h,c,m=0)=>quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c,m)
 const solid=(x,y,z,w,h,d,c,m=0)=>{box(x,y,z,w,h,d,c,m);block(x,z,w,d)}
 function disc(x,y,z,w,h,c,m=0,n=24){
  for(let i=0;i<n;i++){
   const p=t=>[x+w*cos(t*T/n),y+h*sin(t*T/n),z]
   face([x,y,z],p(i),p(i+1),c,m)
  }
 }
 function pool(x,y,z,w,d,c,m=0,n=48){
  for(let i=0;i<n;i++){
   const p=t=>[x+w*cos(t*T/n),y,z+d*sin(t*T/n)]
   face([x,y,z],p(i),p(i+1),c,m)
  }
 }
 function tree(x,z,h=5,y=2){
  const col=pick([0x38644b,0x78904e,0x537647,0x506e42,0x3c7455])
  pole(x,y,z,h*.036,h*.72,0x765342,5,h*.022)
  for(let i=0;i<3;i++){
   const u=x+cos(2.09*i)*h*.17,v=z+sin(2.09*i)*h*.17
   bush(u,y+h*(i===2?.65:.47),v,h*.37,tint(col,1+i*.085))
  }
 }
 function bench(x,z,y=2){
  for(let k=0;k<4;k++)box(x,y+.43,z+.125*k,2,.068,.106,wood)
  for(let k=0;k<3;k++)box(x,y+.61+.134*k,z+.48,2,.096,.052,wood)
  for(let a of both)for(let j=0;j<2;j++)box(x+a*.78,y,z+j*.44,.065,j?.97:.45,.06,night)
  block(x,z+.2,1.8,.48)
 }
 function gable(x,y,z,w,d,c,rise=1.45){
  for(const a of both){
   const X=x+a*w/2
   quad([X,y,z-d/2],[X,y,z+d/2],[x,y+rise,z+d/2],[x,y+rise,z-d/2],tint(c,a>0?.75:1.07),2)
   const Z=z+a*d/2
   face([x-w*.5,y,Z],[x+w*.5,y,Z],[x,y+rise,Z],paper)
  }
 }
 function cabin(x,z,y,w,d,h,col){
  solid(x,y,z,w,h,d,col,6)
  gable(x,y+h,z,w+.44,d+.47,pick([0xa45236,0x7f5f52,0x9b563f]),w*.16)
  const a=z-d*.5-.03
  panel(x,y,a,1.35,2.38,night)
  box(x,y+2.41,a-.43,w*.83,.15,1.05,paper)
  for(let s of both)box(x+s*w*.36,y,a-.79,.122,2.45,.122,paper)
 }
 function lamp(x,z,y=2,h=3.85){
  pole(x,y,z,.163,h*.23,metal,6,.11)
  pole(x,y+h*.19,z,.082,h*.78,0x89959c,6)
  for(let t of [.15,.75,.91])pole(x,y+h*t,z,t>.8?.2:.125,.09,night,7)
  pole(x,y+h*.94,z,.146,.205,paper,8,.284,4)
  pole(x,y+h*.94+.205,z,.285,.27,0xffde99,8,.162,4)
  pole(x,y+h*.94+.475,z,.24,.158,night,8,.045)
 }
 function dinghy(x,z,y,col,k=1){
  for(let s of both){
   const side=[x+.53*s*k,y+.31*k,z]
   for(let d of both){
    const end=[x,y+.43*k,z+d*1.64*k]
    quad(side,end,[x,y,z+1.35*k*d],[x+.36*s*k,y,z],col)
    bar(side,end,.039,paper,4)
   }
  }
  for(let d of both)box(x,y+.23*k,z+d*.45*k,.72*k,.09,.28*k,wood)
 }
 function canals(){
  const X=canal.x
  rect(X,2.047,-46,8.84,25.95,0x468a91,8)
  for(const s of both){
   box(X+s*4.55,2,-46,.27,.27,26,0x96866e)
   for(let j=0;j<4;j++){
    const z=-56+j*6.52,x=X+s*10.57
    cabin(x,z,2,6.16,5.35,R(3.5,5.9),pick(stucco))
    for(let b=0;b<5;b++)bush(X+s*6.18,2,z+b*.56-2.38,R(.58,1.19),pick([pine,0xa54761,0xbb6284]))
    if(j%2)palm(X+s*6.87,z+1.8,R(7,10))
    for(let i=0;i<10;i++)box(X+s*5.71,2,z-3+i*.32,.074,.82,.115,paper)
    box(X+s*5.71,2.58,z-1.56,.09,.1,3.36,paper)
   }
   for(let k=0;k<18;k++)pole(X+s*4.21,2,-58+1.41*k,.09,.63,wood,5)
  }
  for(let j=0;j<24;j++){
   const p=(i,s,b=0)=>[59+i*.5,2.18+bridgeHeight(59+i*.5)+b,-45+s*1.14]
   quad(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),j%2?0xdac2a4:0xb59b84)
   for(const s of both){
    bar(p(j,s),p(j+1,s),.151,paper,4)
    bar(p(j,s,.94),p(j+1,s,.94),.065,paper,4)
    bar(p(j,s),p(j,s,.94),.051,paper,4)
   }
  }
  dinghy(61.97,-54.2,2.07,coral);dinghy(68.08,-49.3,2.06,sun)
  for(const x of [55,59,71,76])tree(x,-32,6)
  for(let i=0;i<90;i++){
   const u=R(-3.9,3.9),z=R(-58,-33)
   rect(X+u,2.062,z,R(.12,.71),.043,pick([0x65a5a8,0x98c2c0,0x346670]))
  }
 }
 function echo(){
  const {x,z,w,d}=lake
  pool(x,2.021,z,16.5,15.6,0x729155,1)
  pool(x,2.039,z,w+.34,d+.34,0xc8b59a)
  pool(x,2.059,z,w,d,0x478e91,8)
  for(let j=0;j<24;j++){
   const a=T*j/24,u=x+16.2*cos(a),v=z+15.47*sin(a)
   if(abs(u+25)<5&&v<76)continue
   if(j%4===0)palm(u,v,R(9,16))
   else if(j!==2&&j!==3)tree(u,v,R(4,8))
  }
  for(let i=0;i<170;i++){
   const a=R(2.4,4.42),r=R(.76,.99),u=x+w*r*cos(a),v=z+d*r*sin(a)
   pool(u,2.074,v,.29,.23,pick([0x849853,0x547a4a,0x86ad5d]),0,7)
   if(i%4===0)pole(u,2.08,v,.051,.164,0xf3a3af,6,.147)
  }
  // Fine crossing jets above the lake, with a broken reflection.
  for(let j=0;j<23;j++){
   let a=j*2.4,r=R(.22,2.35),h=6.38-1.9*r
   const p=t=>[x+1+r*t*cos(a),2.14+h*4*t*(1-t),z+3+r*t*sin(a)]
   for(let i=0;i<10;i++)bar(p(i/10),p((i+1)/10),.019,0xd4f8fb,3)
   rect(x+R(.6,1.5),2.077,z+3-j*.36,R(.21,.78),.078,0xa8d5df)
  }
  for(let [u,v] of [[-21,73],[-31,79],[-19,84]]){
   dinghy(u,v,2.06,paper,1.25)
   const path=[[0,0],[.17,.54],[.42,.91],[.22,1.28],[-.11,1.28]]
   for(let i=1;i<path.length;i++){
    const pt=k=>[u+path[k][0],2.42+path[k][1],v-.87]
    bar(pt(i-1),pt(i),.116,paper,7)
   }
   oval(u-.14,3.7,v-.87,.19,.16,.135,paper)
   box(u-.35,3.61,v-.87,.21,.093,.13,coral)
  }
  cabin(-14,91,2.07,7,4.5,3.6,0xf0d1a2)
  label('BOATHOUSE',-14,4.97,88.64,.47,night,0,0)
  bench(-32,66);bench(-18,66)
 }
 function gallery(){
  const x=116,z=42
  solid(x,2,z+5,26,9.5,10,0xa65942,9)
  for(let j=0;j<3;j++)gable(x-8.5+j*8.5,11.51,z+5,8.58,10.1,0x807c70,1.83)
  panel(x,2.14,z-.024,20,8.51,0x267e8a)
  disc(x-3.34,7.05,z-.048,3.1,3.1,sun)
  for(let i=0;i<4;i++)for(let j=0;j<48;j++){
   const pt=k=>[x-10+k*20/48,6.3-i*.93+sin(k*.152+i*.9)*1.24+cos(k*.38+i)*.39,z-.06-i*.01]
   const a=pt(j),b=pt(j+1)
   quad(a,b,[b[0],2.14,b[2]],[a[0],2.14,a[2]],[0xe98b60,0xc44643,0x632e50,0x152c40][i])
  }
  label('LOS ANGELES',x+2.16,7.65,z-.16,1.15,paper,0,0,.17,.62)
  for(let s of both){
   panel(x+11.37*s,2,z-.04,2.15,4.06,0x344355)
   for(let k=0;k<11;k++)panel(x+11.37*s,2.3+.32*k,z-.07,2.15,.047,metal)
   for(let j=0;j<4;j++)pole(x+(8+j*1.38)*s,2,z-1,.105,1.19,sun)
   palm(x+s*12,34,12)
  }
  for(let j=0;j<5;j++)box(x-8+j*4,10.82,z-.43,.74,.19,.93,night)
  for(let z of [25,37]){
   for(let s of both)pole(x+s*14,2,z,.17,12,wood)
   for(let j=0;j<3;j++)for(let k=0;k<16;k++){
    const pt=t=>[x-14+1.75*t,14-1.5*sin(PI*t/16),z+j*.32]
    bar(pt(k),pt(k+1),.021,night,3)
   }
  }
  for(let j=0;j<9;j++)rect(x-11+j*2.7,2.043,33,.082,5.12,paper)
 }
 function tokyo(){
  const X=65
  rect(X,2.023,153,31,38,0xb98768,2)
  for(let s of both)for(let k=0;k<4;k++){
   const z=141+8.65*k,x=X+s*11.57
   solid(x,2,z,10,5.73,8.49,pick([paper,0xecc89a,0xbb8472]),6)
   gable(x,7.73,z,11.7,8.59,0x454c50,1.5)
   box(x-5.15*s,2,z,.29,3.8,8.45,0x4e3426)
   box(x-5.63*s,5.2,z,1.68,.27,8.84,0x283642)
   for(let j=0;j<3;j++)box(x-5.31*s,2.14,z-2.85+j*2.81,.13,2.48,2.4,0xffc07f,4)
  }
  for(let k=0;k<5;k++){
   const z=142+k*5.53
   const pt=i=>[X+i*.87,7.15+i*i*.018,z]
   for(let i=-7;i<=7;i++){
    if(i<7)bar(pt(i),pt(i+1),.026,night,3)
    if(i%2===0)continue
    const [x,y]=pt(i)
    pole(x,y-.94,z,.341,.76,k%2?0xffc584:0xff5637,9,.33,4)
    for(let h of [0,.76])pole(x,y-.95+h,z,.29,.13,night,8)
    pole(x,y-1.12,z,.046,.2,sun,4)
   }
  }
  solid(X,2,167,3.29,14.45,3.29,0x8e3326)
  for(let j=0;j<3;j++){
   let y=9.9+3.13*j
   pole(X,y,167,4.4-j*.51,1.83,0x283443,4,1.19)
   pole(X,y-.19,167,4.43-j*.51,.19,sun,4,4.44-j*.51,4)
   box(X,y+1.27,167,2.49,1.6,2.49,paper,4)
  }
  pole(X,18.84,167,.135,3.14,sun)
  panel(X,4.03,165.32,2.05,4.2,night)
  for(let s of both){tree(X+s*4.69,162,5);bench(X+s*4,148);lamp(X+4.65*s,141)}
 }
 function union(){
  const x=116,z=195
  rect(x,2.033,188,31,35,0xd1b398,1)
  solid(x,2,z+5,31,8.4,10,0xf4dfba)
  for(let side of both){
   const u=x+side*9.99
   gable(u,10.4,z+5,11.32,10.14,0xbe5638)
   for(let i=0;i<4;i++){
    let a=u-3.82+i*2.51
    panel(a,2,z-.041,1.84,4.75,night)
    disc(a,6.75,z-.043,.92,.92,night)
    panel(a,8.69,z-.042,1.06,1.01,0x8d5a4d)
   }
  }
  box(x,2,z,9.74,11.61,1.64,paper)
  panel(x,2.03,z-.84,6.48,6.25,night)
  disc(x,8.22,z-.86,3.24,3.24,night)
  for(let j=-3;j<=3;j++)panel(x+.89*j,2.2,z-.9,.08,6.14+sqrt(10-j*j),0xba8b52)
  for(let j=0;j<4;j++)panel(x,3+j*1.45,z-.91,6.47,.085,0xba8b52)
  label('UNION STATION',x,12.15,z-.91,.65,0x6f392c,0,0)
  const u=x+9.1
  box(u,10.4,z+2,5.44,13.92,5.48,paper)
  for(let j=0;j<4;j++)panel(u-1.41+.94*j,19,z-.78,.63,3.29,night)
  for(let h of [12.2,18.71,23.1,24.32])box(u,h,z+2,5.94,.28,5.94,0xd39f73)
  pole(u,24.56,z+2,4.68,3.16,0xad513d,4,.02)
  disc(u,16.02,z-.817,1.93,1.93,night,0,36)
  disc(u,16.02,z-.85,1.76,1.76,0xffdea2,4,36)
  for(let i=0;i<12;i++){
   const p=r=>[u+r*sin(i*T/12),16.02+r*cos(i*T/12),z-.882]
   bar(p(1.41),p(1.67),.057,night,4)
   if(i===10||i===2)bar(p(0),p(i===10?1.04:1.37),.076,night,4)
  }
  for(let s of both){
   for(let i=0;i<3;i++)palm(x+12.1*s,178+5.3*i,11+i*.66)
   bench(x+6*s,187);lamp(x+5.9*s,190)
   for(let i=0;i<7;i++)bush(x+s*(4.2+i*.44),2,183,.86)
  }
 }
 function lights(){
  rect(-68,2.032,-5,19.6,26,0xb4a79f,1)
  for(let j=-3;j<=3;j++)for(let k=0;k<7;k++){
   const x=-68+j*2.42,z=-13+k*2.62
   lamp(x,z,2,4.84-abs(j)*.36)
   block(x,z,.3,.3)
   pool(x,2.045,z,.32,.34,0x827873,0,8)
  }
  solid(-68,2,9,19,7,5,0x424b53,5)
  for(let i=0;i<=9;i++)box(-77+i*2,2,6.32,.21,7.5,.34,paper)
  for(let s of both){palm(-68+s*9,-14,13);tree(-68+s*8,3,5)}
 }
 function courts(){
  const x=-23,z=-94
  const h=b=>cityGround(x,b)
  const plane=(u,v,y,w,d,c)=>{
   const p=(i,j)=>[u+i*w*.5,h(v+j*d*.5)+y,v+j*d*.5]
   quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),c,1)
  }
  plane(x,z,.04,15,20,0x358887)
  for(const s of both){
   plane(x+6.9*s,z,.05,.085,19,paper);plane(x,z+9.45*s,.05,13.8,.085,paper)
   plane(x,z+6.91*s,.052,4.4,4.93,0xca6241)
   for(let side of both)plane(x+side*2.21,z+6.91*s,.056,.082,5,paper)
   let b=z+8.75*s,y=h(b)
   pole(x,y,b,.107,3.9,night);block(x,b,.16,.16)
   box(x,y+3.14,b-.71*s,1.83,1.15,.089,paper)
   panel(x,y+3.23,b-.78*s,.68,.51,coral)
   panel(x,y+3.27,b-.79*s,.58,.44,paper)
   for(let j=0;j<16;j++){
    const pt=(a,d=0)=>[x+(.25-d*.22)*cos(T*a/16),y+3.12-d,b-s*1.08+(.25-d*.22)*sin(T*a/16)]
    bar(pt(j),pt(j+1),.026,coral,4)
    bar(pt(j),pt(j+1,.35),.009,paper,3)
   }
   for(let i=0;i<26;i++){
    const p=k=>[x+5.8*cos(PI*k/26),b-s*5.8*sin(PI*k/26)]
    const [u,v]=p(i),[a,b2]=p(i+1)
    bar([u,h(v)+.063,v],[a,h(b2)+.063,b2],.038,paper,4)
   }
  }
  plane(x,z,.06,13.8,.084,paper)
  for(let k=0;k<9;k++)palm(-35.5+4.05*k,-82.4,10+k%3,1.94)
 }
 function malibu(){
  for(let i=0;i<21;i++){
   let x=-175-i*2.62,z=-90-i*2.1+5*sin(i),h=R(4.8,12.5)
   pole(x,-.32,z,10,h,0xa48b6d,8,6.46)
   bush(x,h-.45,z,5.5,0x6e7b49)
   if(i%3===0)cabin(x,h>8?z-1:z,h-.32,7,5,3.8,paper)
  }
  for(let i=0;i<10;i++){
   const x=-176-4.2*i,z=-116-3.8*i
   pole(x,0,z,3.28,R(1,4.1),0x65534d,7,1.92)
   pool(x,.04,z,4.7,4.3,0x9ad6d6,0,16)
  }
  for(let i=0;i<6;i++){
   const x=-161+9.2*i,z=-90+1.1*(i%2),y=cityGround(x,z)
   for(let a of both)for(let b of both)pole(x+3.1*a,y-.51,z+b*2.68,.114,2.54,wood)
   cabin(x,z,y+1.68,7.67,6.13,3.85,pick(stucco))
   box(x,y+1.6,z-3.58,8,.215,1.94,paper)
   panel(x,y+2,z-3.09,6,2.36,0x488197,7)
   palm(x+4,z+2,11,y)
  }
  for(let i=0;i<8;i++){
   const x=-153+i*3.67,z=-107+.5*sin(i),y=cityGround(x,z)
   for(let a of both)bar([x+a*.2,y,z],[x+a*.2,y+1.93,z+.43],.084,paper,4)
   const col=pick([0x36c7cc,0xf87d55,0xffc954,0x3283ad])
   oval(x,y+1.11,z+.25,.36,1.24,.085,col)
   bar([x,y+.06,z+.147],[x,y+2.19,z+.146],.021,paper,4)
  }
 }
 function waterway(){
  // Concrete flood channel, bicycle path and railway beside the viaduct.
  for(const [x,w] of [[68,30],[116.45,32.7],[164,32]]){
   rect(x,2.047,81,w,16,0x9e9687,1)
   rect(x,2.064,81,w,6.23,0x447982,8)
   for(let s of both){
    rect(x,2.072,81+s*3.17,w,.162,0xe6d7ac)
    for(let i=0;i<w;i+=2)rect(x-w/2+i,2.067,81+s*5.36,.044,4.4,0x756f64)
   }
   for(let d of both)rect(x,2.071,92+d*.59,w,.14,night)
   for(let k=0;k<w*1.5;k++)rect(x-w/2+k/1.5,2.064,92,.21,2,wood)
  }
  for(const x of [58,69,107,121,131,159]){
   pole(x,2,70,.15,7.62,metal)
   box(x,8.87,70,.2,.19,3.65,night)
  }
  for(const x of [109,119,129]){
   solid(x,2,92,9.6,3,2.44,pick([0xa64931,0x3e6978,0x304b4b]))
   for(let j=0;j<14;j++)panel(x-4.5+j*.68,2.29,90.755,.086,2.46,0x653b35)
  }
 }
 function freewayDeck(){
  const p=(i,s,y=6.94)=>[freeway[i][0]+s,y,freeway[i][1]]
  for(let i=0;i<freeway.length-1;i++){
   const strip=(s,w,y,c)=>quad(p(i,s-w/2,y),p(i+1,s-w/2,y),p(i+1,s+w/2,y),p(i,s+w/2,y),c,1)
   strip(0,12.84,6.93,0x585964)
   for(let s of [-6.34,0,6.34]){
    quad(p(i,s,6.21),p(i+1,s,6.21),p(i+1,s,7.49),p(i,s,7.49),0xb3ada5)
    strip(s,.21,7.49,paper)
   }
   for(let s of both){
    bar(p(i,s*2.9,6.95),p(i+.0,s*2.9,6.96).map((v,k)=>k===2?v+2.46:v),.049,paper,3)
    strip(s*5.85,.073,6.953,paper)
    if(i%2===0){
     const [x,,z]=p(i,s*2.36)
     box(x,2,z,1.22,4.69,1.37,0x948c85);block(x,z,1.23,1.37)
     box(x,5.96,z,6.31,.67,1.74,0xa9a297)
    }
    if(rand()>.74){
     const [x,,z]=p(i,s*pick([1.68,4.44]))
     box(x,6.95,z,1.65,.83,3.82,pick(carColors));box(x,7.71,z,1.45,.63,2.2,night)
     box(x,8.29,z,1.44,.12,1.57,paper)
    }
   }
  }
  for(let [i,name] of [[5,'DOWNTOWN'],[20,'CIVIC CENTER'],[35,'PASADENA']]){
   const [x,,z]=p(i,0)
   box(x,11,z,10,2.68,.18,0x186952)
   for(let s of both)pole(x+6*s,6.96,z,.093,7.02,metal)
   box(x,13.66,z,12.24,.14,.12,metal)
   label(name,x,12.23,z-.112,.67,paper,0,0)
   for(let s of both)panel(x+s*2.73,11.46,z-.11,1.49,.31,sun)
  }
 }
 function ridges(){
  // Actual ribbons following the hillside; the plan uses these same paths.
  for(let points of [loopRoad,ridgeRoad]){
   for(let k=0;k<points.length-1;k++){
    let [x,z]=points[k],[u,v]=points[k+1],a=Math.atan2(v-z,u-x)
    const pt=(t,b,h=.15)=>{
     const X=x+(u-x)*t-sin(a)*b,Z=z+(v-z)*t+cos(a)*b
     return [X,hills(X,Z)+h,Z]
    }
    for(let j=-3;j<3;j++)quad(pt(-.05,j),pt(1.06,j),pt(1.06,j+1),pt(-.05,j+1),0x67666b,1)
    for(const s of both)bar(pt(0,s*2.82,.19),pt(1,s*2.82,.19),.048,paper,3)
    if(k%2===0)bar(pt(0,0,.196),pt(1,0,.196),.062,sun,3)
   }
  }
  for(let i=0;i<130;i++){
   const x=R(-175,-55),z=R(65,226)
   if(hypot(x+92,z-157)<31||x< -91&&z<132||x> -73&&abs(z-157)<15)continue
   if([...loopRoad,...ridgeRoad].some(([a,b])=>hypot(x-a,z-b)<8))continue
   if(obstacles.some(([l,r,b,t])=>x>l-5&&x<r+5&&z>b-4&&z<t+4))continue
   const y=hills(x,z)
   box(x,y-3.6,z,7.8,3.74,5.97,0x8d7b64)
   cabin(x,z,y+.11,7.34,5.71,R(2.7,4.2),pick(stucco))
   if(i%3===0)tree(x+4.5,z,5,hills(x+4.5,z))
  }
  // A continuous green belt and clusters of trees filling the outer slopes.
  for(let i=0;i<380;i++){
   let x=R(-194,-54),z=R(53,241)
   if(hypot(x+92,z-157)<27||x< -89&&z<110)continue
   const y=hills(x,z)
   if(i%6===0)tree(x,z,4.41,y-.52)
   else bush(x,y-.6,z,R(1.3,3.2),pick([pine,0x6e7d40,0x909046]))
  }
 }
 function cornerDetails(){
  // Art-deco shopfronts, strips of shade and rooftop service equipment.
  for(let {x,z,w,d} of footprints.slice()){
   if(w<7.8||d<8||z< -54||z>152||x< -160||x>160||x< -48&&z>41||abs(x)<31&&abs(z)<26||abs(x+98)<20&&z<50||z===145&&x<80)continue
   const y=2.045,b=z-d*.5-.035
   const c=pick([0x1f6564,0x974030,0xd8a349,0x2e4660,0x324138])
   panel(x,y,b,w-.49,3.46,c)
   for(let j=-1;j<2;j++){
    const u=x+j*w*.29
    panel(u,y+.26,b-.048,w*.25,2.18,0x243e50)
    panel(u,y+2.13,b-.061,w*.22,.118,0xffcf89,4)
    panel(u,y+.29,b-.068,.077,1.93,metal)
   }
   box(x,y+2.42,b-.45,w-.35,.21,1.2,paper)
   if(z<110&&rand()<.64)label(pick(['MARKET','HOTEL','DELI','BAKERY','DINER','COFFEE','BOOKS','BAR']),x,y+2.79,b-.09,.48,paper,0,0)
   if(rand()<.42)lamp(x+w*.39,b-1.51)
  }
  // Rows of detached homes and garden courts in the west.
  for(let x of [-139,-127,-119])for(let z of [-55,-43,-12,0,30,42]){
   if(abs(x+123)<9&&z>26)continue
   if(obstacles.some(([l,r,b,t])=>x>l-4&&x<r+4&&z>b-4&&z<t+4))continue
   rect(x,2.011,z,9,10.55,0x738554,1)
   cabin(x,z,2.024,7,6.2,R(3,4.4),pick(stucco))
   tree(x+3.08,z-4.51,4.13)
   box(x-2.42,2.022,z-3.98,2.92,.035,2.14,0xc8bda1)
  }
  // A commercial street with a cinema marquee and a continuous row of stalls.
  for(let side of both)for(let j=0;j<3;j++){
   const z=32+8*j,x=-123+side*11
   if(obstacles.some(([l,r,b,t])=>x>l-2&&x<r+2&&z>b-2&&z<t+2))continue
   solid(x,2,z,7,4,7,pick(stucco),6)
   box(x,6,z,7.43,.39,7.36,0x984839)
  }
  for(let z of [24,45,55])for(let a of both){
   tree(41+a*8.22,z,6.5)
   box(41+a*8.22,2,z,2.53,.28,3.67,0x71767a)
  }
  // Streetside furnishings, concrete joints and red curbs around every regular block.
  for(let x of avenues.slice(0,-1))for(let j=0;j<streets.length-1;j++){
   let a=streets[j]+5.2,b=streets[j+1]-5.2
   if(x< -47&&a>48||x===0&&a<125||x===-98||x===91&&a>50&&a<125||x===141||b-a<4)continue
   for(let s of both){
    const u=x+8*s
    rect(u,2.028,(a+b)/2,2,b-a,0xc7b8a8,1)
    for(let z=a;z<b;z+=2.73)rect(u,2.034,z,2,.029,0x857d78)
    rect(u-s*.91,2.035,a+1.6,.16,3.2,coral)
    if(a>136&&x<85)continue
    if(!(x===41&&a===-61.8))tree(u,a+3.44,R(4.4,6.4))
    if(b-a>13)lantern(u,b-3.2,-s)
    if(j%2===0){
     pole(u,2,a+6,.195,.72,coral,6)
     pole(u,2.71,a+6,.24,.2,sun,6,.13)
    }
   }
  }
  // Cross-street utilities and low curbside activity.
  for(let z of [-28,18,101,128]){
   for(let x of [-147,-91,-42,8,49,101,151]){
    if(z>50&&x< -38||z===101&&x===101)continue
    pole(x,2,z+5.44,.097,5.44,inkBlue)
    box(x-.77,6.57,z+5.47,2.08,.59,.129,0x16678c)
    for(let a of both)panel(x-.77,6.74,z+5.38,.94,.087,paper)
    box(x-.08,6.31,z+5.34,.39,1.12,.21,night)
    for(let i=0;i<3;i++)disc(x-.08,7.2-.32*i,z+5.22,.113,.113,i===0?0xff4738:0x496262,i===0?4:0,7)
   }
  }
  for(let z of [-65.5,-26,16,62,99,126,209]){
   for(let x=-162;x<159;x+=13.6){
    if(avenues.some(u=>abs(u-x)<9.6)||x< -46&&z>=60||abs(x)<12||z< -60&&x>98||x>32&&x<95&&z===62||rand()<.49)continue
    const color=pick(carColors)
    box(x,2.2,z,4.22,.72,1.86,color);box(x,2.91,z,2.46,.61,1.65,0x2e4458);box(x,3.47,z,2.43,.13,1.66,color)
    for(let a of both)for(let b of both)box(x+a*1.38,2.04,z+b*.85,.69,.51,.27,night)
    block(x,z,4.19,1.86)
   }
  }
  // Far neighbourhoods continue into the haze on all landward edges.
  for(let z=-59;z<253;z+=16)for(let x=-243;x<263;x+=16){
   if(x< -45&&z>45||x> -174&&x<167&&z<228)continue
   let h=R(3.5,13),c=pick(stucco)
   box(x,2,z,R(8,13),h,R(7,13),c,6)
   if(rand()<.28)tree(x+6.92,z,7)
  }
 }
 function streetscape(){
  // Low-rise courtyards and planting in otherwise exposed interior lots.
  for(let [x,z] of [[-145,37],[-68,-45],[21,187],[18,162],[148,171],[-145,4],[-73,36],[99,-42],[-116,0],[28,3]]){
   if(obstacles.some(([l,r,b,t])=>x>l-5&&x<r+5&&z>b-6&&z<t+6))continue
   rect(x,2.018,z,10,12,0x769456,1)
   for(let a of both){
    tree(x+a*3.63,z+3,5.34)
    bush(x+a*4.2,2,z-4,1.4)
   }
   bench(x,z+2.43)
   rect(x,2.032,z-1,1.69,9.93,0xc2aa8c)
  }
  // A car park, glazed terminal wings, service lanes and taxi queue at LAX.
  for(let s of both){
   const x=141+s*20
   rect(x,2.031,-43,21,25,0x626674,1)
   for(let j=0;j<9;j++)rect(x-9.5+j*2.36,2.045,-51,.069,5.7,paper)
   for(let j=0;j<8;j++){
    if(j%3===0)continue
    let u=x-8.32+2.36*j
    solid(u,2.17,-51,1.84,.77,4.21,pick(carColors))
    box(u,2.94,-51,1.59,.58,2.32,0x2c4354);box(u,3.48,-51,1.42,.082,2.14,paper)
   }
   const u=141+s*21
   solid(u,2,-35,18,6.8,7,0x588393,7)
   for(let h of [2.31,5.44,8.67])box(u,h,-35,19.21,.34,8.73,paper)
   for(let j=0;j<6;j++)box(u-8.32+3.16*j,2,-39.21,.25,6.94,.2,0xcec5b8)
  }
  // Refined light-rail waiting shelters and parked local buses.
  for(let [x,z] of [[-47,-8],[42,41],[1,81],[92,-9],[-154,9]]){
   const u=x-5
   solid(u,2.28,z,2.34,2.47,10.41,0xdc5931)
   box(u,2.9,z,2.39,1.15,10.43,0x223748)
   box(u,4.36,z,2.44,.18,10.43,paper)
   box(u,4.49,z,1.62,.27,5.37,metal)
   for(let a of both){
    for(let k=0;k<8;k++)box(u+a*1.21,2.92,z-4.9+k*1.35,.06,1.14,.082,night)
    for(let j of [-3.6,2.91])bar([u+a*.94,2.49,z+j],[u+a*1.27,2.49,z+j],.47,night,8)
    pole(x-8.8,2,z+a*2.62,.079,2.76,night)
    label('LOCAL',u,4.13,z+a*5.24,.178,sun,a===1?PI:0)
   }
   box(x-8.8,4.74,z,1.69,.143,5.75,0x2e666e)
   box(x-8.8,2.5,z,.57,.13,4.18,wood)
  }
  // Surf line, distant sailing craft and small breakwaters offshore.
  for(let j=0;j<26;j++){
   const x=R(-207,218),z=R(-288,-153)
   if(abs(x+54)<28)continue
   const h=R(4,10)
   const a=[x,.62,z],b=[x,h+.73,z],tip=[x+h*.49,1.06,z+.87]
   face(a,b,tip,pick([paper,0xf47b48,0xffe9b3]))
   face([x-.086,.94,z],[x-.12,h*.77,z],[x-h*.31,.92,z-.85],paper)
   box(x,.05,z,h*.71,.52,1.46,0x787e7e)
  }
  for(let j=0;j<300;j++){
   const x=R(-181,180),z=-118+1.4*sin(x*.18)+R(-1.45,1.57)
   if(abs(x+54)<6)continue
   streak(x,.035,z,x+R(.32,2.22),z+.13,R(.024,.19),0xd6f4ef)
  }
  // Terraced path and curved overlooks above the valley.
  for(let k=0;k<62;k++){
   const a=k*.096
   let x=-93+29*cos(a),z=159+27*sin(a),y=hills(x,z)
   if(k%2===0&&z<168)bush(x,y-.34,z,.98,0x638144)
   if(k%6===1&&x< -86&&z>166)tree(x,z,5,y)
  }
  // Broad accents and vents on flat roofs to break up overhead silhouettes.
  for(let [x,z,h] of [[-35,179,45],[-26,153,34],[-14,143,27],[22,144,41],[44,161,53],[31,184,37],[-52,149,27],[106,144,36],[51,205,44],[4,209,45],[-44,212,42]]){
   const y=h+(h>36?6:3.81)
   for(let a of both){
    box(x+a*1.51,y,z,2.45,.68,2.61,metal)
    pole(x+a*1.51,y+.69,z,.95,.16,night,12)
    pole(x+a*1.51,y+.86,z,.27,.06,0x989793)
   }
  }
 }
 const inkBlue=0x324352
 cornerDetails();ridges();echo();canals();gallery();tokyo();union();lights();courts();malibu();waterway();freewayDeck();streetscape()
}
