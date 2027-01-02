import {shenzhen} from './earth.js?v=26'
import {quad,face,tint} from './engine.js?v=23'
import {bush,oval} from './losangeles.js?v=23'
const {PI,sin,cos,round,min,max,abs}=Math
const ivory=0xe5dfcf,white=0xedeff1,dark=0x1b2831,blue=0x39657c,steel=0x97abb4,gold=0xf6cd81,bronze=0xb9976b,wood=0x865641,mint=0x58aca5
// Dimensions in facade space, bottom-centre origin. Panel depth follows the window.
export function panel({P},u,v,b,w,h,id,turn=0){
 const dx=w/2*cos(turn),dz=w/2*sin(turn)
 const A=P(u-dx,v-dz,b),B=P(u+dx,v+dz,b),C=P(u+dx,v+dz,b+h),D=P(u-dx,v-dz,b+h)
 face(A,B,C,id,64);face(A,C,D,id,65)
}
function grade({P,H,y},u,v){
 const [x,,z]=P(u,v,0);return H(x,z)-y
}
function cafe(f,u,v,r,shade){
 const {ring,slab,beam}=f,b=grade(f,u,v)
 beam([u,v,b-.3],[u,v,b+2.7],.047,dark)
 ring(u,v,b+2.23,r,r,.52,shade,0,.17,.17,10)
 ring(u,v,b+.71,.73,.73,.092,wood,0,.73,.73,12)
 for(let d of [-1,1]){
  slab(u+.91*d,v,b,.42,.46,.48,bronze)
  slab(u+1.11*d,v,b+.41,.07,.46,.47,wood)
 }
}
function pots(f,u,v,length){
 if(!f.near)return
 const {slab,P}=f,b=grade(f,u,v)
 slab(u,v,b-1,length,1.7,1.57,0xa9a39b)
 slab(u,v,b+.57,length+.25,1.96,.14,wood)
 for(let j=-1;j<=1;j++)bush(...P(u+j*length*.26,v,b+.99),.93,j?0x527748:0x739454)
}
function streetLamp(f,x,z){
 const {beam,ring,P}=f,b=grade(f,x,z)
 ring(x,z,b-.27,.22,.22,.84,dark,0,.15,.15,8)
 beam([x,z,b],[x,z,b+3.42],.077,dark)
 for(let s of [-1,1]){
  beam([x,z,b+2.83],[x+.47*s,z,b+3.16],.044,dark)
  ring(x+s*.47,z,b+3.08,.15,.15,.49,0xffdda8,4,.22,.22,6)
  ring(x+s*.47,z,b+3.57,.27,.27,.22,dark,0,.035,.035,6)
 }
}
function terrace(f,u,v,w){
 // Drape small plaza panels onto the terrain. Keep the adjacent carriageway clear.
 if(!f.close)return
 const pt=(x,z)=>f.P(x,z,grade(f,x,z)+.038)
 for(let i=-8;i<8;i++){
  const x=u+i*w/16
  for(let j=0;j<3;j++){
   const z=v+j*3.1,r=x+w/16
   quad(pt(x,z),pt(r,z),pt(r,z+3.1),pt(x,z+3.1),j===1?0xbfae98:0xc9c1b4,39)
  }
 }
}
function windows(f,u,v,b,w,h,n,trim=steel,glazing=blue){
 const {slab,near}=f
 slab(u,v,b,w,.66,h,glazing,51)
 if(!near)return
 for(let j=0;j<=n;j++)slab(u+w*(j/n-.5),v+.41,b,.12,.26,h,trim)
 for(let i=1;i<h/3.2;i++)slab(u,v+.41,b+i*3.2,w,.24,.093,trim)
}
function lobby(f,u,v,b,w,h){
 const {slab}=f
 windows(f,u,v,b-1,w,h+1,round(w/2.35),steel,0x294956)
 if(!f.near)return
 for(let j=-1;j<=1;j++){
  let x=u+j*4
  slab(x,v+.54,b-.8,3.87,.35,4.62,dark)
  for(let k of [-1,1]){
   slab(x+.91*k,v+.76,b-.37,1.73,.13,3.85,0x4e7281,51)
   slab(x+.15*k,v+.86,b+.81,.068,.085,1.33,gold)
  }
 }
 slab(u,v+1,b+3.75,13,2.93,.34,steel)
 slab(u,v+2.5,b+3.78,13,.05,.11,0xffe3b2,4)
 panel(f,u,v+.7,b+4.32,6.2,1.16,shenzhen?77:85)
}
export function boutique(f,u,v,b,w,id){
 if(!f.near)return
 const {slab,ring}=f
 const col=[dark,0x8c664d,0xbaac92,0x33403e,0x6f7373][id%5]
 slab(u,v,b-1,w,1.75,7.12,col)
 slab(u,v+.96,b-.55,w-.55,.19,5.03,0x263d47,51)
 slab(u,v+1.23,b+4.3,w-.18,1.31,1.87,id%2?dark:ivory)
 panel(f,u,v+1.942,b+4.48,min(w-.4,8.3),1.55,id)
 slab(u,v+1.37,b+4.17,w-.17,1.5,.11,gold,4)
 if(!f.close)return
 const r=w*.29
 for(let s of [-1,1]){
  slab(u+s*(w*.5-.27),v+1.52,b-.51,.43,1.24,4.75,col)
  slab(u+s*1.51,v+1.59,b-.6,.17,.98,4.82,bronze)
  slab(u+s*.14,v+1.31,b+.86,.075,.21,1.33,white)
  let x=u+s*r
  if(s===1&&[24,34,50,56,59,61].includes(id)){
   slab(x,v+1.47,b+.11,w*.235,1.09,.26,ivory)
   panel(f,x,v+1.1,b+.47,w*.236,3.29,94)
   for(let k of [-1,1]){
    const q=x+.54*k,z=v+1.61,H=b+.37
    const shirt=k===1?0x233c4f:0xc26148
    oval(...f.P(q,z,H+1.77),.15,.188,.14,ivory,8)
    f.beam([q,z,H+1.48],[q,z,H+1.71],.077,ivory)
    ring(q,z,H+.79,.213,.14,.79,shirt,0,.31,.18,9)
    for(let r of [-1,1]){
     f.beam([q+.125*r,z,H+.8],[q+.165*r,z+.061*r,H+.04],.096,ivory,0,.058)
     f.beam([q+.26*r,z,H+1.49],[q+.36*r,z+.095,H+.83],.077,shirt,0,.047)
    }
   }
  }else if(s===1){
   panel(f,x,v+1.14,b+.52,min(3.42,w*.21),3.39,88+(id*3)%7)
   for(let k of [-1,1])slab(x+k*w*.127,v+1.31,b+.2,.09,.13,3.61,gold,4)
  }else{
   // Recessed, stocked display cases, projecting shelves and brushed brass uprights.
   for(let i=0;i<3;i++){
    const a=b+.54+i*1.08
    slab(x,v+1.48,a,w*.24,.85,.12,bronze)
    for(let j=-1;j<=1;j++){
     slab(x+j*w*.073,v+1.42,a+.14,w*.05,.39,.41+.17*((id+j+i)%2),[0xbe654a,ivory,0x74afa9,bronze][(id+j+4+i)%4])
    }
   }
  }
 }
 slab(u,v+1.13,b+2.65,2.96,.21,.14,steel)
 if(id%4===0)for(let i=0;i<9;i++){
  const x=u+w*((i+.5)/9-.5)
  quad(f.P(x-w/18,v+1.9,b+4.1),f.P(x+w/18,v+1.9,b+4.1),f.P(x+w/18,v+3.41,b+3.61),f.P(x-w/18,v+3.41,b+3.61),i%2?ivory:col)
  slab(x,v+3.42,b+3.45,w/9,.1,.22,i%2?ivory:col)
 }
}
function street(f,w,d,h,ids,front=ivory,gap=17){
 const {solid,slab,near,tree}=f
 solid(0,0,-5,w,d,h+5,front)
 slab(0,0,h-.92,w+.92,d+.92,1.06,front,50)
 slab(0,0,6.31,w+1,d+1,.38,dark)
 const v=d/2,b=grade(f,0,v)
 if(!near)return [v,b]
 const n=max(1,round((w*.5-gap)/16)),step=(w*.5-gap)/n
 for(let s of [-1,1]){
  for(let i=0;i<n;i++){
   let u=s*(gap+(i+.5)*step),id=ids[(s===1?i*2:i*2+1)%ids.length]
   boutique(f,u,v+.33,grade(f,u,v),step-.11,id)
   if(i%2===0){
    tree(u+3,v+9,9+(i%4))
    pots(f,u,v+7,5.3)
   }else if(f.close)cafe(f,u,v+6.5,1.82,id%3?0xd99d59:0xa14839)
  }
  for(let j=0;j<6;j++)slab(s*w*.5,0,6.89+j*(h-7)/6,.48,d,.15,bronze)
 }
 return [v,b]
}
// Continuous swept fascia and soffit, including the waved eaves at Nanshan.
function sweep(f,w,v,b,path,depth,height,col,m=0,n=40){
 const {P}=f
 function row(t){
  const u=w*(t-.5),[dz,h]=path(t),z=v+dz,y=b+h
  return [P(u,z,y),P(u,z,y+height),P(u,z-depth,y+height),P(u,z-depth,y)]
 }
 let a=row(0)
 for(let i=1;i<=n;i++){
  let c=row(i/n)
  for(let k=0;k<4;k++){const j=(k+1)%4;quad(a[k],c[k],c[j],a[j],m===4?col:tint(col,[1,.99,.79,.67][k]),m)}
  a=c
 }
}
function banner(f,u,v,b,w,h,id){
 f.slab(u,v,b-.27,w+.56,.94,h+.54,dark)
 panel(f,u,v+.51,b,w,h,id)
}
// Local +v faces the north street. The central path and the western
// opening have neither a building footprint nor a continuous roof.
function coco(f){
 const {slab,solid,near,close,beam,ring,roof,local,P,line,tree}=f
 const cream=0xf4e6cd,teal=0x32606b,leaf=0x497758
 const floor=grade(f,0,0),streetY=grade(f,0,80)
 const block=(u,v,w,d,h)=>solid(u,v,-2,w,d,h+2,teal,51)
 block(0,-65,150,32,22)
 for(let s of [-1,1]){
  block(44*s,64,62,30,21)
  block(58*s,31,34,36,20)
  block(58*s,-32,34,34,20)
 }
 block(-58,-1,34,28,20)
 // A raised gallery crosses above each entry. Landings use a deck, not a wall.
 function deck(u,v,w,d,h){
  slab(u,v,h-.62,w,d,.62,cream)
  roof(local,u,v,h,w,d)
 }
 deck(0,64,26,30,13)
 deck(58,-1,34,28,12)
 slab(0,63,13,26,25,8,blue,51)
 roof(local,0,63,21,26,25)
 // Cylindrical corner at the southeast edge.
 f.hit(ring(-61,-54,-3,23,22,24,blue,51),21)
 for(let j=0;j<=3;j++)ring(-61,-54,4+j*5.6,23.6,22.6,.54,cream,0,23.6,22.6,44,false)
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const h=9+j*6
   slab(44*s,79,h,62,1.4,.55,cream)
   slab(75*s,34,h,1.4,60,.5,cream)
  }
  if(near)for(let j=0;j<4;j++)boutique(f,s*(20+j*15),79,streetY,14.95,[24,25,26,31][j])
 }
 // Open canopy with a glazed upper drum and a clear 20 m entrance below.
 ring(0,75,13,26,14,9,blue,51)
 for(let h of [13,17,21])ring(0,75,h,26.55,14.55,.32,cream,0,26.55,14.55,44,false)
 ring(0,75,21.8,30,18,.65,dark)
 ring(0,75,22.45,30,18,.25,gold,4)
 slab(0,93,18,26.8,1,5.4,dark)
 panel(f,0,93.55,18.2,26,4.88,0)
 for(let s of [-1,1]){
  slab(s*14,82,streetY-1,1,1,11,bronze)
  banner(f,s*39,80.2,11,20,9.45,s===1?94:97)
 }
 // Recessed courtyard. Each tier has its own edge, glass and planting.
 for(let tier=0;tier<3;tier++){
  const h=6.6+tier*6.45
  deck(0,-46,84,6.3,h)
  for(let s of [-1,1]){
   deck(s*38,0,6.3,92,h)
   deck(s*27,46,28,6.3,h)
   if(near){
    for(let y of [h+.98,h-.36]){
     slab(38*s,0,y,.14,92,.13,bronze)
     slab(35*s,0,y,.14,92,.13,y<h?0xffda89:steel,y<h?4:0)
     slab(27*s,43,y,28,.13,.12,steel)
    }
    for(let v=-44;v<=44;v+=4)slab(35*s,v,h,.11,.11,1,steel)
    for(let v=-36;v<=36;v+=18){
     slab(35.6*s,v,h,1.35,8,.55,bronze)
     slab(35.6*s,v,h+.54,1.29,7.7,.57,leaf)
     if(close)for(let k=-3;k<=3;k+=2)bush(...P(35.6*s,v+k,h+1),.85,leaf)
    }
   }
  }
  slab(0,-42.92,h+.99,84,.12,.12,steel)
  slab(0,-42.92,h-.32,84,.12,.16,0xffca76,4)
  if(near)for(let i=-40;i<=40;i+=4)slab(i,-42.92,h,.1,.11,1,steel)
 }
 if(!near)return
 for(let k=-3;k<=3;k++){
  boutique(f,k*11,-49,3.8,10.93,31+k)
  if(k%2===0)panel(f,k*11,-48.85,14,8,4.6,92+k)
 }
 for(let s of [-1,1]){
  for(let i=-4;i<=4;i++){
   if(s>0&&Math.abs(i)<2)continue
   slab(s*40.85,i*10,1,.38,.41,19,bronze)
   if(i<4)panel(f,s*40.74,i*10+5,7.9,8,3.8,88+(i+4)%8,-s*PI/2)
  }
  for(let i of [-27,-11,12,28]){
   tree(28*s,i,8.2)
   cafe(f,21*s,i,2.65,i<0?0xd56b43:0x37a395)
  }
 }
 // Sunset aperture: an original pair of offset brass hoops, open through the middle.
 for(let r of [5.6,6.35]){
  line(t=>P(-5+r*cos(2*PI*t),-15+(r-6)*2,6.45+r*sin(2*PI*t)),48,.23,r>6?bronze:0xffbf50,r>6?0:4)
 }
 ring(-5,-15,floor,7,3,.42,ivory)
 // Inlaid rings sit entirely on the flat, lowered part of the DEM.
 for(let r of [9,14,14.45])line(t=>P(r*cos(2*PI*t),r*sin(2*PI*t),floor+.06),60,.062,gold)
}
// The commercial podium runs between the two existing rows of residential towers.
// Leave the station mouth and the diagonal pedestrian approach clear.
function pingzhou(f){
 const {solid,slab,near,close,ring,sign,text,beam,tree}=f
 const pearl=0xf1e7dd,jade=0x177976,red=0xcd5241
 solid(-9,-10,-5,161,224,30,pearl)
 slab(-9,-10,24.9,162,225,.68,ivory)
 for(let side of [-1,1]){
  slab(-9+side*80,-10,7,2,224,11,blue,51)
  for(let i=0;i<3;i++)slab(-9+side*81,-10,7+5.5*i,2.1,224,.67,pearl)
 }
 // Folded facade and wrapping fins over a recessed entrance.
 slab(-9,102,0,160,1.8,24,0x234762,51)
 for(let k=-20;k<20;k++){
  const x=-7+k*4,off=2.3+2*cos(k*.24),low=9+2.7*cos(k*.23)
  slab(x,102+off,low,4.03,off*2,25.4-low,pearl)
  slab(x,102.1+off*2,low,4.06,.35,.49,0xffca85,4)
  if(near)for(let s of [-1,0,1])slab(x+s*1.25,102.15+off*2,low+.5,.23,.55,24.9-low,bronze)
 }
 slab(-10,111,13.4,48,2,10.6,jade)
 if(near){
  sign('宝安大仟里',-10,112.13,19.64,5.56,white)
  text('BAOAN  DAQIANLI',-10,112.18,14.75,1.36,0xffd7a1)
 }
 const b=grade(f,-10,105)
 lobby(f,-10,103,b,28,11)
 slab(-10,109,b+5.3,38,11,.78,bronze)
 for(let side of [-1,1]){
  if(near)for(let i=0;i<4;i++){
   let u=-10+side*(25+15.1*i)
   boutique(f,u,103.5,grade(f,u,104),15,[32,36,34,41,49,39,53,38][i+(side>0?4:0)])
   if(i%2===0)cafe(f,u,117,2.05,i===0?jade:red)
   tree(u,124,9)
  }
  banner(f,-10+side*57,112,9,17,15,side>0?89:97)
 }
 // Small shops on the approach, with staggered signs, striped canopies and lanterns.
 if(!near)return
 for(let side of [-1,1]){
  const u=side*42-9
  for(let j=0;j<5;j++){
   if(side===1&&(j===2||j===3))continue // Film Lab occupies this pair of bays.
   const v=136+8*j,base=grade(f,u,v),tone=[red,jade,dark,bronze,red][j]
   solid(u,v,base-1,15,7.95,7+(j%3),tone)
   slab(u-side*7.52,v,base,.22,7.7,4,blue,51)
   panel(f,u-side*7.72,v,base+4.24,7.55,1.48,[53,43,55,33,31,32,28,49,27,54][j+(side>0?5:0)],side*PI/2)
   for(let i=-3;i<=3;i++)slab(u-side*8.75,v+i*1.12,base+3.82,2.74,1.13,.22,i%2?tone:ivory)
   if(close){
    for(let i=-3;i<=3;i++)slab(u-side*7.77,v+i,base,.23,.074,3.81,steel)
    slab(u-side*7.76,v,base+.8,.24,7.6,.12,gold,4)
    for(let i of [-1,1]){
     slab(u-side*7.78,v+i*1.5,base+1.6,.18,2.6,1.61,0xb37e57,4)
     slab(u-side*7.84,v+i*1.5,base+2.37,.22,2.66,.086,wood)
    }
   }
   if(close)for(let i of [-1,1]){
    ring(u-side*9.67,v+i*3,base+2.9,.29,.29,.78,0xff9438,4,.26,.26,8)
    beam([u-side*7.85,v+i*3,base],[u-side*7.85,v+i*3,base+3.8],.069,steel)
   }
  }
  for(let i=0;i<3;i++)streetLamp(f,-10+side*18,128+i*22)
 }
 // Suspended lanterns form leading lines back to the entrance.
 for(let j of [137,152,167]){
  const h=grade(f,-9,j)+(j===167?12.6:9)
  const pt=t=>[-9+65*(t-.5),j,h-2.2*sin(t*PI)]
  f.line(t=>f.P(...pt(t)),22,.06,steel)
  for(let i=1;i<16;i++){
   const [u,v,y]=pt(i/16)
   beam([u,v,y],[u,v,y-.39],.055,dark)
   ring(u,v,y-1.42,.44,.44,1.04,i%2?0xff7234:0xffcb79,4,.44,.44,10)
   for(let dh of [-1.42,-.4])ring(u,v,y+dh,.36,.36,.096,bronze,0,.36,.36,8)
  }
 }
 for(let k=-2;k<=2;k++)pots(f,9+1.8*k,120+6*k,3)
}
function wongtee(f){
 const {slab,beam,P,near}=f,[v,b]=street(f,157,150,11.2,[28,29,30,31],0xb2684f)
 slab(0,v,b+5.36,66,4,6.32,0xa65336)
 for(let j=0;j<7;j++)slab(0,v+2.13,b+5.84+j*.87,66,.22,.064,0x66322a)
 lobby(f,0,v+2.1,b,25,5.76)
 panel(f,0,v+2.35,b+6.63,23.4,4.39,1)
 if(near){
  for(let i=-8;i<=8;i++)oval(...P(i*8,v-2,12.39),2.95,1.42,2.25,0x536946,8)
  for(let s of [-1,1]){
   for(let i=0;i<6;i++){
    let z=v+8+i*2.37
    for(let [a,c] of [[[s*6,z,0],[s*6,z,3.6]],[[s*6,z,3.6],[s*3.46,z,6.3]],[[s*3.46,z,6.3],[0,z,6.3]]]){
     let A=[a[0],a[1],b+a[2]],C=[c[0],c[1],b+c[2]]
     beam(A,C,.26,0xc24971)
     beam([A[0],z+.22,A[2]],[C[0],z+.22,C[2]],.081,0xffb4cb,4)
    }
   }
   pots(f,s*7.5,v+18,2.5)
   banner(f,s*24,v+2.62,b+6.1,9.1,5,94)
  }
 }
}
function link(f){
 const {slab,beam,near}=f,[v,b]=street(f,159,168,12,[31,46,32,33],ivory,21)
 windows(f,0,v+.31,b-1,42,15,18)
 lobby(f,0,v+1,b,19,8.45)
 for(let s of [-1,1]){
  slab(s*33,v,b+6.54,23,6,8,ivory)
  slab(s*33,v+3,b+8,23.15,.4,2.3,dark)
  beam([s*15,v+14,b],[s*15,v+14,b+9.3],.33,white)
  beam([s*15,v+14,b+6.3],[s*22,v+15,b+9.53],.17,white)
  banner(f,s*52,v+1,b+6.61,13,5.54,s>0?91:96)
 }
 slab(0,v+9,b+9,48,17,.48,0x719496,51)
 if(near){
  for(let i=-9;i<=9;i++)slab(i*2.5,v+9,b+9.5,.17,17,.23,white)
  for(let i=0;i<=7;i++)slab(0,v+1+i*2.3,b+9.46,48,.14,.21,white)
 }
 panel(f,0,v+17.64,b+9.6,18.5,3.46,2)
}
function avenue(f){
 const {slab,near,P}=f,[v,b]=street(f,162,98,19,[32,33,34,35,36,37,46],0x38576c,11)
 terrace(f,0,v+1,159)
 if(f.close)for(let i=-3;i<=3;i++){
  const x=i*20+7
  streetLamp(f,x,v+10)
  if(i!==0)for(let j=0;j<2;j++)cafe(f,x+3+j*3,v+6.6,1.35,0xe9d2b1)
 }
 const wave=t=>[2.27+2*cos(t*PI*4),1.14*sin(t*PI*4)]
 windows(f,0,v,b+6.34,161,13,67,steel,0x29425b)
 for(let j=0;j<=10;j++)sweep(f,162,v,b+6.94+j*1.22,wave,4.37,.34,white,0,near?38:15)
 lobby(f,0,v+1,b,21,5.87)
 panel(f,0,v+4.61,b+11,24,4.5,3)
 for(let s of [-1,1]){
  banner(f,47*s,v+4.5,b+8,12,8.4,s>0?91:96)
  if(near)for(let j=0;j<3;j++){
   const u=s*(10+j*22)
   f.tree(u,v+14,13.5)
   if(f.close)cafe(f,u+2,v+12,2.54,0xc6a288)
  }
 }
}

function coastal(f){
 const {slab,near,beam,P,line,ring}=f,[v,b]=street(f,258,88,26,[38,39,40,46,31,30],0xb49a76,28)
 ring(0,v-7,b-2,36,18,30,0x336685,51)
 for(let j=0;j<6;j++)ring(0,v-7,b+2+j*4.7,36.3,18.3,.21,white,0,36.3,18.3,44,false)
 lobby(f,0,v+11,b,25,9)
 panel(f,0,v+11.67,b+18.9,30,5.63,4)
 for(let s of [-1,1]){
  banner(f,s*46,v+.73,b+7.56,17,17,s<0?101:91)
  banner(f,s*79,v+.73,b+12,34,7,s<0?76:80)
  if(near)for(let j=0;j<23;j++)slab(s*(56+j*3.1),v+.48,b+7,.56,1.19,19,ivory)
  for(let j=0;j<5;j++)beam([s*18,v+15+4*j,b],[s*18,v+15+4*j,b+8],.19,white)
 }
 if(near)for(let j=0;j<5;j++){
  const z=v+15+4*j
  line(t=>P(t*36-18,z,b+8+5*sin(PI*t)),18,.21,white)
  if(j<4)for(let i=0;i<=12;i++)beam([i*3-18,z,b+8+5*sin(i*PI/12)],[i*3-18,z+4,b+8+5*sin(i*PI/12)],.097,steel)
 }
}
function raffles(f){
 const {slab,near,beam}=f,[v,b]=street(f,168,112,21,[41,32,42,43,46,31],white,20)
 windows(f,0,v+.23,b+5.74,166,14.7,62,white,0x326a84)
 terrace(f,0,v+1,121)
 const path=t=>[10+3.8*cos(t*PI*4),2.56*cos(t*PI*4)+1.29*sin(t*PI*2)]
 for(let j=0;j<4;j++)sweep(f,167,v,b+9.55+j*.6,path,14,.54,j%2?white:bronze,0,near?64:22)
 for(let j=0;j<6;j++)sweep(f,167,v-j*1.33,b+9.42,path,.34,.19,0xffc56e,4,near?64:22)
 for(let j=-5;j<=5;j++)if(j)beam([j*15,v+4,b-2],[j*15,v+4,b+9.65+path(j*15/167+.5)[1]],.41,steel)
 lobby(f,0,v+1,b,28,9.61)
 panel(f,0,v+13.91,b+13.6,26,4.87,5)
}
function king(f){
 const {ring,slab,near}=f,[v,b]=street(f,125,89,20,[44,45,31,48],bronze,23)
 ring(0,v-1,b-3,27,11,24,0xc5a061,50)
 for(let j=0;j<4;j++)ring(0,v,b+6+j*1.16,28,12,.58,0xffc065,j%2?4:0,28,12,44,false)
 lobby(f,0,v+10,b,18,5.6)
 banner(f,0,v+10.59,b+10.66,43,13.6,97)
 panel(f,0,v+12.37,b+6.21,18.3,3.43,6)
 for(let s of [-1,1]){
  banner(f,41*s,v+1,b+7.4,18,11.76,s<0?91:96)
  for(let j=0;j<4;j++)slab(42*s,v+.54,b+7+j*4,40,.67,.29,gold,4)
 }
}
function holiday(f){
 const {slab,near}=f,[v,b]=street(f,281,76,24,[46,24,47,48,49],0xc7b291,23)
 windows(f,0,v,b+6.9,279,10,80,bronze,0x223c47)
 lobby(f,0,v+.68,b,47,16.26)
 for(let i of [6.4,11.62,16.5])slab(0,v+1,b+i,281,3,1.2,ivory)
 for(let s of [-1,1]){
  for(let i=0;i<3;i++)banner(f,s*(31+i*21),v+3,b+6.37,10,14.7,89+i+Number(s>0)*8)
  for(let i=0;i<10;i++)slab(s*(27+i*11),v+1.5,b+6,.41,1.33,18,ivory)
 }
 panel(f,0,v+.93,b+18.83,30,5.63,7)
}
function haiya(f){
 const {ring,slab,near}=f,[v,b]=street(f,192,154,23,[31,32,48,50,51],steel,18)
 for(let s of [-1,1]){
  ring(s*35,v-3,b-2,23,16,28,0x526c91,51)
  for(let i=1;i<=5;i++)ring(s*35,v-3,b+i*4.74,23.53,16.53,.42,white,0,23.53,16.53,48,false)
  banner(f,s*36,v+13.42,b+7,16,14,s>0?90:96)
  for(let i=0;i<9;i++)slab(s*(10+i*.77),v+8,b-1,.44,.91,23.4,[0xe66560,0xffad52,0xd5d764,0x80b655,0x65c9c7,0x6782b5,0x9267a3,0xdc70b1,white][i],4)
 }
 lobby(f,0,v+5,b,21,17)
 slab(0,v+6,b+16,35,7,5.21,white)
 panel(f,0,v+9.55,b+16.4,23,4.31,8)
}
function qianhai(f){
 const {slab,near,beam}=f,[v,b]=street(f,270,81,24,[52,33,25,46,31],0xb7a68f,39)
 windows(f,0,v+.69,b+6,248,17,75,bronze,0x4f6b77)
 lobby(f,0,v+1,b,78,16)
 slab(0,v+7,b+9,92,16,.37,0x6d909f,51)
 slab(0,v+15,b+8.86,92,.36,.61,white)
 if(near)for(let i=-15;i<=15;i++)slab(i*3,v+7,b+9.36,.11,16,.17,white)
 for(let s of [-1,1]){
  beam([s*22,v+10,b],[s*29,v+11,b+9.27],.45,white)
  beam([s*22,v+10,b],[s*17,v+11,b+9.27],.31,white)
 }
 banner(f,-53,v+2,b+7.2,21,15.3,94)
 panel(f,0,v+2,b+15.25,27.57,5.17,9)
}
function uni(f){
 const {slab,solid}=f,[v,b]=street(f,245,132,27,[26,53,32,30,31],ivory,20)
 for(let s of [-1,1]){
  solid(s*47,v-20,24,28,35,68,blue,45)
  for(let i=-5;i<=5;i++)slab(s*47+i*2.61,v-2.28,25,.31,.46,66,white)
  slab(s*22,v+2,b,3.44,7,27,white)
  banner(f,s*44,v+1,b+8,21.2,16.9,s>0?99:89)
 }
 windows(f,0,v+.7,b,41,22,17)
 lobby(f,0,v+1.13,b,28,10)
 slab(0,v+2,b+21,47.44,7,6,white)
 panel(f,0,v+5.56,b+21.2,28.9,5.41,10)
}
function moi(f){
 const {slab}=f,[v,b]=street(f,135,48,31,[54,55,31,24,56,57],0xb09a82,17)
 windows(f,0,v+.61,b+6,133,17,46,bronze,0x455767)
 for(let i=-3;i<=3;i++)if(i)banner(f,i*17.7,v+1.53,b+7.4,14.1,15.2,[96,91,99,0,88,90,97][i+3])
 lobby(f,0,v+1,b,21,17)
 slab(0,v+2.2,b+22.2,133,3.6,8.84,ivory)
 if(f.near)for(let i=-39;i<=39;i++)f.beam([i*1.65,v+4.21,b+22.4],[i*1.65+(i%2?.58:-.58),v+4.21,b+31],.13,bronze)
 for(let s of [-1,1])slab(s*11,v+2,b,1.32,3.55,22.23,white)
 slab(0,v+2.4,b+20.93,23.2,3.45,1.32,white)
 panel(f,0,v+4.55,b+23.32,32,6,11)
 slab(0,v+3.3,b+6,38,7,.55,bronze)
}
export const szMalls=[
 [-14016,-9264,6,PI,coco],[-32625,-5175,5,-.643501109,pingzhou],[-13406,-9253,5,PI,wongtee],[-13411,-9013,5,0,link],
 [-12896,-9005,5,PI/2,avenue],[-12726,-8999,5,-PI/2,avenue],
 [-25881,-11047,5,PI-.1,coastal],[-27183,-11627,5,-PI/2,raffles],
 [-7181,-8620,5,PI+.2,king],[-22103,-8784,5,-.37,holiday],
 [-29197,-6293,5,PI/2,haiya],[-29884,-9458,5,0,qianhai],
 [-16412,2996,5,PI-.4,uni],[-10700,-7933,5,PI/2,moi]
]

// California
function farmers(f){
 const {slab,solid,ring,beam,near,tree}=f
 const [v,b]=street(f,101,49,6.7,[69,68,70,71,64],0xe3d8be,5)
 terrace(f,0,v+1,101)
 if(near){
  for(let j=-3;j<=3;j++)streetLamp(f,j*13.6+3.3,v+11)
  for(let s of [-1,1]){
   for(let i=0;i<9;i++){
    const x=s*(6.1+i*.89)
    slab(x,v+3,b+.36,.87,1.18,.59,wood)
    for(let k=0;k<3;k++)oval(...f.P(x+.22*(k-1),v+3.1,b+1.08),.17,.17,.17,[0xdc522e,0x9cb246,0xffac37][i%3],5)
   }
  }
 }
 slab(0,v+1,b+5.95,104,4,1.07,0x215342)
 slab(0,v-4,b+7,104,14,1,0xa85237)
 solid(0,v-2,b-2,10,9,22.33,white)
 slab(0,v-2,b+19.66,10.43,9.48,.6,ivory)
 slab(0,v-2,b+20.27,8.95,8.43,.55,0xd2c6ab)
 panel(f,0,v+2.55,b+11.69,7.65,7.65,95)
 panel(f,0,v+2.55,b+9.87,9.27,1.74,14)
 panel(f,0,v+2.55,b+8.15,9.13,1.71,15)
 for(let s of [-1,1]){
  panel(f,s*5.06,v-2,b+12.05,6.88,6.88,95,-s*PI/2)
  slab(s*4.76,v+2.66,b+6.79,.47,.43,13.37,ivory)
  tree(s*16,v+9,15)
 }
 beam([0,v,b+20],[0,v,b+27],.067,steel)
 slab(1.52,v,b+25,3,.08,1.62,0xc83522)
 slab(0,v+2.64,b-1,8.1,.4,5.8,0x195340)
 panel(f,0,v+2.89,b+2,7.24,1.35,87)
 if(near)for(let i=-7;i<=7;i++){
  const x=i*6.82
  if(i)cafe(f,x,v+7+i%2*1.9,2.18,i%3?0xd76334:0xe4b577)
  if(i%2===0)pots(f,x+2.4,v+12,2.94)
 }
}
function marquee(f){
 const {slab,solid,ring,near,beam}=f,[v,b]=street(f,123,71,25,[61,62,64,60],0xe4c49c,21)
 for(let s of [-1,1]){
  slab(s*17,v+1,b+5,6,7,20,0xac6244)
  slab(s*17,v+1,b+24,5,6,2.3,ivory)
  for(let k=-1;k<=1;k++)slab(s*17+k*1.3,v+4.6,b+6,.39,.49,18.6,gold,4)
  banner(f,s*30,v+1,b+8,10,14,s<0?93:90)
 }
 lobby(f,0,v+1,b,23,8)
 slab(0,v,b+8,25,6,17,0x265860)
 for(let i=-5;i<=5;i++)slab(i*2,v+3.23,b+8,.24,.59,16,bronze)
 for(let i=0;i<3;i++){
  slab(0,v+4+i,b+11,10-i*2,4,15+2*i,mint)
  slab(0,v+4+i,b+25.7+2*i,10-i*2,4.3,.45,gold,4)
 }
 for(let i=0;i<5;i++){
  const star=j=>[3.28*sin(j*PI*.4),v+8.24,b+25+3.28*cos(j*PI*.4)]
  beam(star(i),star(i+2),.18,gold,4)
 }
 panel(f,0,v+8.41,b+15.48,19.2,3.6,16)
 ring(0,v+1,b+5.9,17.8,12,5.8,0xb85b2c)
 for(let i=0;i<7;i++)ring(0,v+1,b+6+i*.91,18,12.2,.183,gold,4,18,12.2,40,false)
 panel(f,0,v+13.29,b+7.35,14.6,2.74,75)
 if(near)for(let j=-23;j<=23;j++){
  let t=j*.064
  for(let h of [5.73,11.9])ring(sin(t)*17.62,v+1+cos(t)*12.18,b+h,.158,.158,.281,0xffedac,4,.16,.16,5)
 }
}
function beverly(f){
 const {solid,slab,near,ring,tree,hit}=f,v=138,b=grade(f,58,v)
 solid(-31,0,-5,153,276,51,0xc1c5c3,50)
 solid(54,-25,-5,91,226,51,0xbabfc4,50)
 hit(ring(45,87,-4,55,51,50,0xd2d7d8,50),46)
 for(let j=0;j<=12;j++)ring(45,87,b+10+j*2.94,55.34,51.34,.177,steel,0,55.34,51.34,48,false)
 windows(f,-15,v,b-1,124,11,32)
 lobby(f,18,v+1,b,23,8)
 banner(f,-18,v+1,b+13,29,27,99)
 for(let j=0;j<7;j++)slab(-30,v+.08,b+11+j*4.93,151,.28,.21,white)
 for(let j=0;j<3;j++)boutique(f,-46-j*21,v+1,b,20.65,[58,56,51][j])
 const x=79,z=129
 slab(45,v+.62,b+7,53,2,1.53,dark)
 // Raised corner lettering follows a tangent of the metal screen.
 for(let [s,h] of [['BEVERLY',33],['CENTER',26.7]])f.text(s,x,z,b+h,4.35,dark,0,.62)
 panel(f,77,130,b+12,17,10,88,-.62)
 if(near)for(let i=0;i<8;i++)tree(-86+i*20,150,17+i%3)
}
function westfield(f){
 const {slab,near,P,tree,beam}=f,[v,b]=street(f,256,260,18,[64,50,56,46,51],0x7a7263,28)
 windows(f,0,v,b,61,20,25,steel,dark)
 lobby(f,0,v+1,b,24,7.4)
 for(let s of [-1,1]){
  slab(s*51,v+1,b+7,55,5,14,0x24201e)
  for(let i=0;i<22;i++)slab(s*(24+i*2.46),v+4,b+7,.76,1.53,16-i%3*.45,wood)
  banner(f,s*61,v+5.28,b+9.3,13,10,s<0?91:96)
  if(near)for(let i=0;i<4;i++){
   tree(s*(19+i*15),v+12,22-i)
   for(let j=0;j<3;j++)bush(...P(s*(20+i*15+j*4),v+2,b+21),2.85,0x40613b)
  }
 }
 slab(0,v+2,b+10,44,6,14,dark)
 panel(f,0,v+5.07,b+15.6,36,6.75,13)
 panel(f,0,v+5.08,b+11,20.2,3.79,23)
}
function rodeo(f){
 const {slab,solid,ring,arcades,near,tree}=f
 const v=30,b=grade(f,0,v)
 solid(0,-7,-4,94,73,21,0xdac5ad)
 for(let s of [-1,1]){
  solid(27*s,v-3,b-1,36,17,18.4,ivory)
  for(let h of [7.1,15.62,17])slab(27*s,v-3,b+h,37,18,.54,white)
  arcades(32,v+5.72,6.38,6,ivory,27*s,b+8.52)
  for(let i=0;i<3;i++){
   const x=s*(15+i*12)
   boutique(f,x,v+5.71,b,11.75,(s===1?[59,60,56]:[56,51,37])[i])
   slab(x,v+8,b+3.92,9.44,3,.33,s>0?0x74b6b8:0x334652)
  }
  tree(s*25,v+13,14)
  if(near)for(let j=0;j<=4;j++)pots(f,s*7,v+8+2.3*j,1.56)
 }
 terrace(f,0,v+8,90)
 if(near)for(let i of [-4,-2,2,4])streetLamp(f,i*9,v+12)
 arcades(17,v,9.4,3,ivory,0,b+2)
 panel(f,0,v+.66,b+11.8,16.5,3.1,74)
 for(let j=0;j<11;j++)slab(0,v+1+j*.7,b-.45,11,.75,2.8-.205*j,0xc1ad97)
 const u=-12
 for(let i=0;i<3;i++)ring(u,v+1,b+17+i*2.4,6.61-.48*i,6.61-.48*i,2.52,ivory,0,6.61-.48*i,6.61-.48*i,8)
 ring(u,v+1,b+24,6,6,6.3,0x598277,0,1,1,8)
 f.beam([u,v+1,b+30],[u,v+1,b+33],.13,bronze)
 for(let i=0;i<3;i++)ring(0,v+14,b+.29+i*.79,2.68-i*.85,2.68-i*.85,.6,ivory,0,3-i*.85,3-i*.85)
 ring(0,v+14,b+.91,2.93,2.93,.05,0x46adbc)
 if(near)for(let j=0;j<12;j++){
  const a=j*PI/6
  f.line(t=>f.P((.5+2*t)*cos(a),v+14+(.5+2*t)*sin(a),b+2.15+3.7*t*(1-t)-1.22*t),12,.039,0x96dbe8)
 }
}
function ovation(f){
 const {slab,solid,tree,near,beam}=f,v=76,b=grade(f,0,v)
 solid(0,-26,-5,96,99,29,ivory)
 for(let s of [-1,1]){
  solid(s*32,49,b-4,30,55,31,white)
  windows(f,s*32,v+1,b,29,23,10,dark,0x253644)
  boutique(f,s*32,v+1,b,27,s<0?64:50)
  banner(f,s*33,v+2.16,b+9,21,13,s<0?93:90)
  slab(s*19,v+1,b,3,4,27,ivory)
  tree(s*24,v+10,16)
 }
 windows(f,0,v-49,b+4,33,20,9)
 panel(f,0,v-48.4,b+9,22,4.13,73)
 for(let i of [-1,1]){
  banner(f,i*13.7,v-7,b+2,3.8,12,i>0?90:93)
  for(let j=0;j<4;j++)slab(i*15,v-16-j*6,b,2.7,2.74,18,0xe4dfda)
 }
 slab(0,v-4,b+16,38,5,3.86,white)
 panel(f,0,v-1.41,b+16.37,16.7,3.13,17)
 panel(f,-32,v+2,b+23,21.1,3.96,72)
 for(let i=0;i<29;i++)slab(0,v-1-i*.75,b-.43,23,.81,.67+i*.195,0xcfc7bd)
 for(let s of [-1,1])beam([s*9,v,b+1.2],[s*9,v-22,b+6.9],.13,steel)
 if(near)for(let j=-12;j<=12;j++){
  const u=j*3.28,z=v+9,y=grade(f,u,z)+.21
  for(let k=0;k<5;k++){
   const pt=(i,r)=>f.P(u+r*sin(i*.4*PI),z+r*cos(i*.4*PI),y)
   face(pt(k,1),pt(k-.5,.48),pt(k+.5,.48),0xe39494)
   face(pt(k-.5,.48),pt(k+.5,.48),f.P(u,z,y),0xde8a8a)
  }
 }
}
function live(f){
 const {slab,beam,near}=f,[v,b]=street(f,149,64,22,[63,64,65,68],0x4c565d,11)
 lobby(f,0,v+1,b,20,8)
 for(let s of [-1,1]){
  slab(23*s,v+5,b-2,9,6,33,dark)
  banner(f,s*23,v+8.59,b+5.38,8,24,s>0?90:101)
  for(let k=0;k<4;k++)slab(s*23+3.13*(k-1.5),v+8.62,b,.25,.44,32,0x43aeff,4)
  banner(f,s*47,v+1,b+8,28,12,s>0?97:92)
  f.tree(s*38,v+9,14)
 }
 banner(f,0,v+4,b+10.77,34,10.4,98)
 panel(f,0,v+5,b+20,29,5.44,19)
 for(let i=0;i<3;i++)beam([-20,v+6,b+8+i*.78],[20,v+6,b+8+i*.78],.16,gold,4)
}

function brand(f){
 const {slab,arcades,ring,tree,near,P,beam}=f,[v,b]=street(f,112,78,19,[66,64,62,61],0xd7ad8a,14)
 arcades(106,v+1,8.53,13,ivory,0,b+8.34)
 slab(0,v+1,b+17,114,4,.64,white)
 panel(f,0,v+2,b+17.7,23.2,4.35,20)
 lobby(f,0,v+1,b,26,6.74)
 for(let s of [-1,1]){
  tree(s*19,v+14,19)
  panel(f,s*31,v+2,b+9,20,3.75,s>0?66:62)
 }
 const z=v+20,a=grade(f,0,z)
 ring(0,z,a-1,9,6,1.76,ivory)
 ring(0,z,a+.78,8.6,5.68,.11,0x357e92)
 ring(0,z,a+.8,1.46,1.46,3,0x5d766c,0,.73,.73)
 oval(...P(0,z,a+5.3),.53,1.71,.37,gold)
 oval(...P(0,z,a+7.26),.35,.37,.35,gold)
 for(let s of [-1,1]){
  beam([0,z,a+6.3],[s*1.35,z,a+7.9],.16,gold)
  if(near)for(let j=0;j<9;j++)f.line(t=>P(s*(j-4)*1.79*(1-t),z-4+3*t,a+.82+12*t*(1-t)),11,.062,0xd5faff,4)
 }
}
function walk(f){
 const {slab,ring,beam,near}=f,[v,b]=street(f,113,81,21,[67,64,68,70],0xaf4d41,28)
 windows(f,0,v+1,b,53,21,14,steel,0xad8466)
 lobby(f,0,v+2,b,24,7.6)
 for(let s of [-1,1]){
  banner(f,s*36,v+1,b+7.42,15,13,s>0?90:93)
  for(let i=0;i<3;i++)slab(s*(17+i*2.31),v+2.66,b,.34,1.1,22,0x4588ff,4)
 }
 slab(0,v+3,b+8.5,36,3,1.57,dark)
 ring(0,v+3,b+11.82,5.16,3,8.29,blue,51,5.16,3,26)
 for(let j=0;j<4;j++)ring(0,v+3,b+13+j*1.5,5.22,3.05,.12,0x68adff,4,5.22,3.05,26,false)
 if(near)for(let s of [-1,1]){
  const x=13*s,z=v+6
  slab(x,z,b,1.5,1.5,12,dark)
  for(let j=0;j<5;j++){
   const outer=t=>f.P(x+(3.2+.43*j)*cos(t*2*PI),z+j*.16,b+14+(3.2+.43*j)*sin(t*2*PI))
   f.line(outer,36,.128,j%2?0xef6fa7:0x55c8fc,4)
  }
  for(let j=0;j<6;j++)f.beam([x,z,b+14],[x+3.22*cos(j*PI/3),z,b+14+3.22*sin(j*PI/3)],.21,steel)
 }
 panel(f,0,v+6.12,b+13.57,24,4.5,21)
 panel(f,0,v+5.1,b+8.26,14,2.63,67)
 for(let i=-4;i<=4;i++)slab(0,v+4,b+7.64+i*.12,35,2,.061,0xff9d48,4)
}
function santa(f){
 const {slab,ring,near,tree}=f,[v,b]=street(f,97,77,17,[64,50,59,46],ivory,17)
 ring(0,v-9,b-2,25,18,19,0x51737a,51)
 for(let j=0;j<3;j++)ring(0,v-9,b+5+j*5.61,27,22,1.43,white,0,27,22,44,false)
 lobby(f,0,v+9,b,21,5.42)
 panel(f,0,v+13.2,b+11.73,22.34,4.19,22)
 for(let s of [-1,1]){
  tree(s*22,v+18,15)
  if(near)for(let i=0;i<3;i++)cafe(f,s*(9+i*4),v+18+i*2,2.18,0xe4d8be)
 }
}
export const laMalls=[
 [1825,4660,3,0,farmers],[1998,4619,6,PI-.15,marquee],[190,4984,5,0,beverly],
 [-3605,3208,18,PI+.63,westfield],[-1918,4176,31,0,rodeo],[3685,8037,4,0,ovation],
 [10593,1653,5,-.1,live],[11362,12573,35,PI,brand],[2532,11866,5,.39,walk],
 [-10507,-1887,6,PI-.71,santa]
]
