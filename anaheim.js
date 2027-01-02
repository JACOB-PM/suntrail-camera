// Original Sunspire and Pacific Bay architecture, loaded only near the resort.
import {studio,ink,gold,pearl,glass,T} from './architecture.js?v=26'
import {quad,face} from './engine.js?v=23'
import {bar,bush,oval} from './losangeles.js?v=23'
import {track} from './orange.js?v=26'
const {PI,sin,cos,abs}=Math
const coral=0xd85343,aqua=0x207c89,blue=0x29458c,pink=0xd38773,ivory=0xffeccb,cream=0xf2ce96
const colors=[coral,0xffab39,0x48dbcf,0x4399ff,0xaa73ff,0xff6097]
function lamp(f,u,v,h=4.5){
 const {beam,ring}=f
 beam([u,v,0],[u,v,h],.14,ink,0,.074)
 ring(u,v,h-.1,.32,.32,.68,0xffda8d,4,.46,.46,6)
 ring(u,v,h+.58,.55,.55,.37,aqua,0,.04,.04,6)
}
function castle(f){
 const {P,slab,solid,ring,beam,close,near,text}=f
 // Paired wings leave a real through passage under the astrolabe.
 ring(0,48,.01,69,64,.085,0xd6b698,0,69,64,60)
 for(let s of [-1,1]){
  solid(24*s,0,0,36,16,11,cream)
  slab(24*s,0,10,37,17,1.3,ivory)
  solid(13*s,-8,10,14,16,11,pink)
  if(near)for(let j=0;j<10;j++){
   const x=s*(7+j*3.66)
   slab(x,8.15,4,1.5,.29,4.8,blue)
   slab(x,8.33,4.5,.25,.1,4.1,gold,4)
   slab(x,8.35,8.72,2,.34,.25,ivory)
   slab(x,8,11.28,1.53,1.38,1.44,ivory)
  }
  for(let i=0;i<6;i++){
   const u=s*(12+i*8),v=32+3*i
   ring(u,v,.1,4,3,.7,ivory,0,4,3,12)
   bush(...P(u,v,1.29),2.52,i%2?0xbf5059:0x548550)
   if(close)lamp(f,u,v+4)
  }
 }
 slab(0,0,13,17,16,10,pink)
 for(let i=0;i<24;i++){
  const p=(a,r,v)=>P(r*cos(a*PI/24),v,7+r*sin(a*PI/24))
  for(let v of [-8,8]){
   quad(p(i,6,v),p(i+1,6,v),P(6*cos((i+1)*PI/24),v,13.2),P(6*cos(i*PI/24),v,13.2),cream)
   bar(p(i,6,v),p(i+1,6,v),.45,ivory)
   bar(p(i,6.55,v+.1),p(i+1,6.55,v+.1),.107,gold,4,.107,4)
  }
  quad(p(i,6,-8),p(i,6,8),p(i+1,6,8),p(i+1,6,-8),0xb17e65)
  const a=i*T/24,q=r=>[r*cos(a),8.42,18+r*sin(a)]
  beam(q(2.62),q(i%2?3.4:4.2),.16,gold,4,.028)
 }
 beam([0,8,18],[0,8.39,18],2.62,blue)
 for(let i=0;i<12;i++){
  const pt=j=>[2.52*cos(j*T/12),8.66,18+2.52*sin(j*T/12)]
  beam(pt(i),pt(i+1),.16,gold,4)
 }
 beam([0,8.73,18],[0,8.73,20],.14,ivory,4)
 beam([0,8.73,18],[1.3,8.73,17.4],.14,ivory,4)
 function tower(u,v,h,r,b,roof){
  const n=near?12:8
  ring(u,v,b,r,r,h-b,ivory,0,r*.91,r*.91,n)
  ring(u,v,h-3,r*.93,r*.93,2.6,pink,0,1.14*r,1.14*r,n)
  ring(u,v,h-.4,r*1.2,r*1.2,.55,gold,4,r*1.2,r*1.2,n)
  ring(u,v,h,r*1.24,r*1.24,r*1.27,roof,0,r*.47,r*.47,n)
  ring(u,v,h+r*1.26,r*.5,r*.5,r*1.71,roof,0,.08,.08,n)
  ring(u,v,h+r*1.24,r*.54,r*.54,.32,gold,4,r*.54,r*.54,n)
  const t=h+3*r
  beam([u,v,t-.5],[u,v,t+3],.1,gold,4)
  face(P(u,v,t+3),P(u+3.3,v,t+2.2),P(u,v,t+1.35),coral)
  if(near)for(let i=0;i<8;i++){
   const a=i*T/8,x=u+.954*r*cos(a),z=v+.954*r*sin(a)
   beam([x,z,h-8],[x,z,h-3.4],.21*r,blue)
   beam([x+.16*r*cos(a),z+.16*r*sin(a),h-7.6],[x+.16*r*cos(a),z+.16*r*sin(a),h-3.7],.052*r,gold,4)
   beam([u+1.235*r*cos(a),v+1.235*r*sin(a),h],[u+.48*r*cos(a),v+.48*r*sin(a),h+1.27*r],.083,gold)
  }
 }
 tower(0,-5,39,7.3,22,blue)
 for(const s of [-1,1]){
  tower(s*9,8,21,3.3,0,blue)
  tower(s*16,-6,30,4.8,16,aqua)
  tower(s*28,1,17,4.2,0,blue)
  tower(s*42,4,14,5.6,0,aqua)
  tower(s*5,0,28,2,21,coral)
  for(let i=0;i<6;i++)f.tree(s*(51+i*7),14-i*6,11+i%3*3)
 }
 text('SUNSPIRE',0,8.7,13.7,.99,blue,0)
}
const names=['BAKERY','SODA','ARCADE','BOOKS','FLOWERS','BISTRO','RECORDS','SUNSET','VISTA','MARKET','COCOA','PIER']
function row(f,n,w=15){
 const {slab,solid,text,close,near,tree}=f
 for(let i=0;i<n;i++){
  const u=(i-(n-1)*.5)*w,j=(i+Math.round(abs(f.x)))%12,h=8+(j*7)%5
  const c=[0xc56548,0xe4aa6e,0x75aa9b,0xdd917d,0xe4c088,0x7f9bb1][j%6],trim=[aqua,coral,blue][j%3]
  solid(u,0,0,w-.22,15,h,c)
  slab(u,0,h,w+.12,15.65,.46,ivory)
  slab(u,7.65,h-1,w,.63,.44,cream)
  if(!near)continue
  slab(u,7.56,.34,w-1.17,.21,3.36,ink)
  slab(u,7.66,3.78,w-.62,.49,1.37,trim)
  for(let k=-2;k<=2;k++){
   const x=u+k*(w-1)/5
   slab(x,7.68,5.63,1.74,.46,h-7.03,ivory)
   slab(x,7.95,5.74,1.28,.22,h-7.38,glass)
   slab(x,7.9,.45,(w-1)/5-.27,.15,2.82,j%2?0x845b44:0x426985)
   if(close){
    slab(x,8.03,.49,.12,.14,2.7,gold,4)
    slab(x,8.04,2.61,(w-1)/5-.31,.09,.078,gold,4)
    slab(x,8.1,5.74,.12,.1,h-7.39,cream)
   }
  }
  slab(u,8.93,3.42,w-.55,2.59,.17,trim)
  if(close){
   for(let k=0;k<17;k++)slab(u+((k+.5)/17-.5)*(w-.55),10.16,2.99,(w-.55)/17,.19,.57,k%2?ivory:trim)
   text(names[j],u,8,4,.87,0xffefc5)
   lamp(f,u-w*.48,12.65)
   if(i%2===0)tree(u+1,13.7,9+i%3)
  }
 }
}
function railway(f){
 const {P,slab,solid,text,ring,beam,near}=f
 for(let s of [-1,1]){
  solid(s*21,0,.05,23,10,6.35,0xb75941)
  slab(s*21,0,6.4,25,12,.8,aqua)
  for(let j=0;j<6;j++){
   const x=s*(12+j*3.46)
   slab(x,5.12,1.11,2.18,.14,4,ink)
   slab(x,5.21,1.27,.15,.14,3.7,gold,4)
   beam([x,6,0],[x,6,6.43],.15,ivory)
  }
 }
 slab(0,0,6.39,21,12,3,coral)
 ring(0,0,9.38,10,8,5,aqua,0,5,3,4)
 text('SUN LINE',0,6.1,7.22,1.48,ivory)
 if(near)for(let x=-32;x<=32;x+=4)lamp(f,x,8)
}
function rides(f){
 const {ring,slab,beam,tree,hit,P,text,near,close}=f
 // Lagoon with a walkable edge, view towards the south.
 const edge=ring(0,-95,.08,115,76,.22,0x398ea5,8,115,76,72,false)
 edge.forEach((p,i)=>face(p,edge[(i+1)%72],P(0,-95,.3),0x328298,8))
 hit(edge,.3,false,true)
 for(const s of [-1,1]){
  beam([s*26,0,0],[0,0,51],1.75,ivory)
  beam([s*26,0,0],[0,0,51],1,coral,4)
  slab(s*26,0,0,10,14,6,coral)
  for(let j=0;j<7;j++)tree(s*(57+11*j),-4,12+j%3*3)
 }
 for(let i=0;i<72;i++){
  const pt=(j,r,v)=>[r*cos(j*T/72),v,51+r*sin(j*T/72)]
  for(let v of [-2,2]){
   beam(pt(i,43,v),pt(i+1,43,v),.5,ivory)
   beam(pt(i,40,v),pt(i+1,40,v),.32,colors[Math.floor(i/12)],4)
   beam(pt(i,43,v),pt(i+1,40,v),.21,coral)
   if(i%3===0)beam(pt(i,42,v),pt(i+3,4,v),.174,gold,4)
  }
  beam(pt(i,43,-2),pt(i,43,2),.31,ink)
 }
 beam([0,-3,51],[0,3,51],6,blue)
 for(let i=0;i<12;i++){
  const a=i*T/12
  beam([2*cos(a),-3.25,51+2*sin(a)],[9*cos(a),-3.25,51+9*sin(a)],1.14,gold,4,.16)
 }
 if(near)for(let i=0;i<48;i++){
  const a=i*T/48,Q=j=>[118*cos(j*T/48),-95+79*sin(j*T/48)]
  beam([...Q(i),.94],[...Q(i+1),.94],.092,ink)
  beam([...Q(i),0],[...Q(i),1],.11,aqua)
  if(i%4===0&&i!==36)lamp(f,...Q(i))
 }
 if(close)for(let s of [-1,1])for(let i=0;i<6;i++){
  tree(s*(34+14*i),-184,13+i%4);lamp(f,s*(27+14*i),-177)
 }
}
function rails(id,near){
 const n=id?240:256
 for(let i=0;i<n;i++){
  const p=track(id,i/n),q=track(id,(i+1)/n),a=Math.atan2(q[2]-p[2],q[0]-p[0])
  const Q=([x,y,z],u,v)=>[x-u*sin(a),y+v,z+u*cos(a)]
  for(let s of [-1,1])bar(Q(p,s*.94,0),Q(q,s*.94,0),id?.22:.13,id?coral:ink,4)
  if(!id){
   bar(Q(p,0,-.92),Q(q,0,-.92),1.72,0x806859,4)
   if(near)for(let j=0;j<5;j++){
    const v=p.map((x,k)=>x+(q[k]-x)*j/5)
    bar(Q(v,-1.32,-.11),Q(v,1.32,-.11),.127,0x704a37,4)
   }
  }else{
   bar(Q(p,0,-.91),Q(q,0,-.91),.37,0xf67e3b,4,.37,4)
   bar(Q(p,-1,.02),Q(p,1,.02),.17,ivory,4)
   if(i%4===0)for(let s of [-1,1]){
    const foot=Q(p,s*2.34,41-p[1])
    bar(foot,Q(p,s*.91,-.27),.38,aqua)
    bar(foot,Q(track(id,(i+4)/n),s*.91,-.27),.19,ivory,4)
   }
  }
 }
}
function resort(f){
 const {solid,slab,text,tree,near,close}=f
 solid(0,0,0,140,39,39,cream)
 for(let i=-5;i<=5;i++){
  const x=i*12
  slab(x,20,0,1.7,4.5,40,ivory)
  if(i<5)for(let j=0;j<9;j++){
   slab(x+6,20,6+3.6*j,10,1,2.4,glass)
   slab(x+6,21,5.6+3.6*j,11,3,.47,ivory)
  }
 }
 slab(0,26,4.85,41,16,1.33,aqua)
 slab(0,20,0,41,1,4.8,glass)
 for(let i=-3;i<=3;i++)slab(i*6,30,0,.64,.64,4.87,ivory)
 text('CITRUS HOTEL',0,21,40,4.4,gold)
 for(let i=-4;i<=4;i++)tree(i*15,42,16)
}
function parking({slab,solid,near,text}){
 for(let i=0;i<5;i++){
  slab(0,0,3.5*i,155,110,.74,0x999897)
  if(i)slab(0,55,3.5*i,155,1,1,pearl)
 }
 for(let i=-7;i<=7;i++)solid(i*10,0,0,2,109,14,0xaaa7a0)
 if(near)for(let j=-3;j<=3;j++)for(let i=-16;i<=16;i++)if((i+j)%4){
  slab(i*4,j*14,14.77,2.17,4.66,1.12,[coral,ink,glass,pearl][abs(i+j)%4])
  slab(i*4,j*14,15.86,1.92,2.65,.53,ink)
 }
 text('PARKING',0,55.8,8,4,gold)
}
export function drawAnaheim(H,dist,local){
 const site=(x,z,a,fn,r=1400)=>{const d=dist(x,z);if(d<r)studio([x,z,0,a,fn],H,d,local)}
 site(42630,-24080,0,castle)
 site(42630,-24428,0,railway)
 site(42700,-24858,PI,pier)
 site(42360,-24927,0,beacon)
 site(42470,-24128,0,carousel)
 site(42800,-23992,0,carousel)
 for(const [x,z] of [[42630,-23935],[42785,-24118],[42450,-23989],[42426,-24246],[42235,-24246],[42235,-23906],[42915,-24368],[42411,-24614],[42863,-24625],[42288,-24865],[42112,-24320],[42120,-23842],[42570,-25094],[42770,-25094]])site(x,z,0,gardens,1130)
 site(42510,-24980,0,rides)
 if(dist(42630,-24100)<1450)rails(0,dist(42630,-24100)<660)
 if(dist(42712,-24952)<1400)rails(2,true)
 for(let s of [-1,1]){
  site(42630+s*27,-24291,-s*PI/2,f=>row(f,12))
  site(42630+s*48,-24591,-s*PI/2,f=>row(f,12,18))
  site(42308,-24440+s*28,s===1?0:PI,f=>{
   // Bookend the two storefronts without blocking the playable interiors.
   for(let j=-9;j<=9;j++){
    const x=42320+j*17
    if(abs(x-(s===1?42260:42380))<16)continue
    site(x,f.z,f.angle,g=>row(g,1,17))
   }
  })
 }
 site(42115,-24655,PI,resort)
 site(42126,-24085,0,parking)
 site(42970,-24730,0,parking)
 site(42125,-24930,0,resort)
 site(42630,-24440,0,({slab,tree,ring,near,beam,solid})=>{
  slab(0,-70,.01,40,494,.095,0xdba980)
  slab(-133,0,.02,792,40,.12,0xd8b38b)
  slab(-180,0,.012,12,478,.082,0xd7bb8e)
  slab(-420,68,.01,16,263,.087,0xd7bb8e)
  slab(0,183,.01,56,219,.14,0xe4bd8c)
  slab(0,-287,.01,425,15,.08,0xe6c799)
  slab(250,89,.01,23,185,.11,0xdfbb91)
  slab(-100,-361,.01,294,18,.12,0xe2b890)
  slab(112,-374,.01,65,119,.12,0xd8ae89)
  for(let i=0;i<7;i++)ring(-110+i*31,300,.04,12,12,.1,0xdb9568,0,12,12,12)
  slab(-75,302,.01,381,86,.09,0xd9b78e)
  for(let s of [-1,1]){
   for(let j=0;j<14;j++)tree(73*s,-251+j*17,11+j%4)
   for(let j=0;j<8;j++)tree(28*s,65+j*17,15+j%3)
   for(let j=0;j<19;j++)tree(-447+j*19,s*11,10+j%5)
   if(near)for(let i=0;i<9;i++){
    const v=-235+i*24
    slab(s*6,v,.111,.087,23.9,.012,ivory)
    slab(s*7,v,.111,.087,23.9,.012,ivory)
   }
  }
  for(let i=0;i<14;i++){
   const u=-450+i*26
   for(let s of [-1,1])beam([u,11*s,0],[u,11*s,6.6],.1,ink)
   if(near)for(let j=-9;j<=9;j++){
    const h=5+j*j*.017
    beam([u-1.36,j*1.2,h],[u+1.36,j*1.2,h],.094,colors[(j+9)%6],4)
   }
  }
 })
 // Landscape belts around the peripheral gardens.
 site(42500,-24400,0,({P,tree,near,slab,ring})=>{
  for(let i=0;i<150;i++){
   const x=((i*331)%950)-450,v=((i*169)%1283)-607
   if(v< -65&&abs(x-130)>100||v>85&&v<310&&abs(x-130)>115&&x> -210||v< -420){
    const [u,y,z]=P(x,v,0)
    if(u<42215&&z< -24000||abs(Math.hypot((u-42630)/310,(z+24100)/315)-1)<.065)continue
    ring(x,v,.005,26,22,.1,0x80a35a,0,26,22,9)
    bush(u,y+4,z,6,0x3a734c)
    if(near)tree(x+6,v,13)
   }
  }
 })
}

function pier({P,slab,beam,solid,text,ring,tree,near,close}){
 // Boardwalk runs east from the lagoon. The arch opens onto the coaster.
 slab(0,0,.025,232,68,.11,0xc18f66)
 for(let s of [-1,1]){
  solid(s*28,1,.13,28,11,5.2,s<0?coral:aqua)
  slab(s*28,1,5.33,30,13,.37,cream)
  for(let i=0;i<6;i++){
   const u=s*(16+i*4.61)
   slab(u,6.65,1.03,3.82,.42,2.8,ink)
   slab(u,6.94,3.86,4.53,.18,.24,gold,4)
  }
  for(let i=0;i<10;i++){
   const u=s*(11+9*i)
   beam([u,-5,0],[u,-5,7.7],.13,ivory)
   beam([u,-5,7.7],[u,-5,8.21],.28,gold,4)
   if(i<9)for(let j=0;j<6;j++){
    const q=k=>[u+s*1.5*k,-5,7.46-1.44*sin(k*PI/6)]
    beam(q(j),q(j+1),.045,ink)
    if(near)ring(...q(j),.16,.16,.25,colors[j],4,.23,.23,7)
   }
  }
  for(let i=0;i<7;i++)tree(s*(41+11*i),24,12+i%3)
  beam([s*10,4,0],[s*10,4,10],.71,aqua)
  for(let i=0;i<6;i++)ring(s*10,4,1+i*1.47,.74,.74,.33,ivory,0,.74,.74,12)
 }
 slab(0,4,6.77,23,1.23,3.23,blue)
 text('PACIFIC RUN',0,4.71,7.36,2.04,gold)
 for(let y of [6.85,9.94])slab(0,4.72,y,23,.15,.14,coral,4)
 if(close)for(let i=-65;i<65;i++)slab(i*1.75,0,.136,.032,68,.01,0x7f5f49)
}
function gardens({P,ring,tree,slab,beam,near}){
 for(let j=0;j<12;j++){
  const x=(j%4-1.5)*32,v=(Math.floor(j/4)-1)*31
  ring(x,v,.01,14,13,.15,0x61994f,0,14,13,10)
  for(let k=0;k<4;k++){
   const a=k*2.4+j*3.91,u=x+7*cos(a),w=v+6*sin(a)
   const [X,,Z]=P(u,w,0)
   if(abs(Math.hypot((X-42630)/310,(Z+24100)/315)-1)<.045)continue
   bush(...P(u,w,3.74+k),4+k%2*2,k%2?0x397b5b:0x63913e)
   if(near)beam([u,w,0],[u,w,4+k],.48,0x886049)
  }
 }
}
function beacon({ring,beam,P,solid,near}){
 solid(0,0,0,10,10,4,ivory)
 for(let j=0;j<6;j++)ring(0,0,j*5,7-j*.6,7-j*.6,5,j%2?coral:ivory,0,6.4-j*.6,6.4-j*.6,14)
 ring(0,0,30,5,5,1,blue)
 ring(0,0,31,2.9,2.9,5,gold,4)
 ring(0,0,36,4,4,4,aqua,0,.2,.2)
 for(let j=0;j<8;j++){
  const a=j*PI/4
  beam([3*cos(a),3*sin(a),31],[3*cos(a),3*sin(a),36],.24,ink)
 }
}
function carousel({P,beam,ring,near}){
 ring(0,0,0,19,19,1.05,cream)
 ring(0,0,1,4,4,9,aqua)
 for(let i=0;i<24;i++){
  const p=(j,r,h)=>P(r*cos(j*T/24),r*sin(j*T/24),h)
  face(p(i,20,9),p(i+1,20,9),p(0,0,19),i%2?coral:ivory)
  quad(p(i,20,9),p(i+1,20,9),p(i+1,20,7.8),p(i,20,7.8),aqua)
  bar(p(i,20,7.8),p(i+1,20,7.8),.14,gold,4,.14,4)
  bar(p(i,15,1),p(i,15,11),.24,gold)
  if(near)oval(...p(i,15,3+sin(i*2)*.6),1.2,1.12,1.7,colors[i%6],7)
 }
}
