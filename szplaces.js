import {boutique,panel} from './malls.js?v=21'
import {quad,face,tint} from './engine.js?v=14'
import {bar,oval,bush} from './losangeles.js?v=14'
import {T,pearl,steel,ink,glass,gold} from './architecture.js?v=21'
const {PI,abs,cos,sin,min,max,sqrt,exp,hypot}=Math
const brass=0xcb9960,teal=0x368986,scarlet=0xbe3625
// Local street installations retain the through lane and frame the shops.
function streetArt({x,P,beam,line,slab,ring,near,text}){
 if(!near)return
 const east=x>-8000
 for(let j=0;j<4;j++){
  const v=-15*j
  for(let s of [-1,1]){
   const u=6.8*s
   slab(u,v,-1,.22,.22,8,ink)
   if(east){
    slab(u,v,5.8,2.7,.28,.19,brass)
    for(let k of [-1,1]){
     ring(u+k,v,4.42,.37,.37,1,scarlet,4,.37,.37,10)
     beam([u+k,v,5.4],[u+k,v,5.8],.04,brass)
     beam([u+k,v,4.42],[u+k,v,4.06],.065,gold,4)
    }
   }else{
    slab(u,v,2.7,1.64,.28,4.11,0x153844)
    text(['5G','IC','VR','AI'][j],u,v+.17,5.5,.67,0x81edff)
    for(let k=-1;k<=1;k++){
     const a=u+.32*k,b=4.6+.41*k
     beam([a,v+.19,3],[a,v+.19,b],.044,0x50e6fa,4)
     beam([a,v+.19,b],[a+.26,v+.19,b+.26],.047,gold,4)
    }
   }
  }
  if(east){
   const point=t=>P(13.6*t-6.8,v,6.85-1.35*sin(PI*t))
   line(point,18,.038,ink)
   for(let i=1;i<16;i++)oval(...point(i/16),.125,.19,.125,0xffbb5a,6,4)
  }
 }
}
export const delta=[
 [-10630,-8451,0,0,streetArt,700],[-7391,-8090,0,2.48,streetArt,700],
 [-28101,-14775,7,.96,minghua,3200],[-13399,-9571,7,.014,convention,5500],
 [-13673,-7901,64,PI/2,culture],[-13676,-7730,64,PI/2,culture],[-13194,-7910,9,-PI/2,museum],
 [-14008,-8388,17,.012,exchange,10500],[-10547,-8393,5,0,seg,14500],
 [-12425,-6762,5,0,upper],[-12162,-6690,7,0,loftTower,14500],[-12251,-6761,4,0,loftTower,11000],
 [-8160,-8594,6,PI/2+.11,mixc],[-31067,-7126,6,-.63,uniwalk],
 [-24038,-8263,5,0,elephant],[-10092,-6399,10,0,sports,4700],
 [-26069,-8444,38,0,hanking,14500],[-42707,9050,6,.139,expo,8100]
]
function minghua({P,slab,hit,sign,text,line,beam,near,tree}){
 // A continuous basin under the liner and fountain array.
 const basin=[]
 for(let i=0;i<64;i++){
  const p=q=>P(85*cos(q*T/64),12+32*sin(q*T/64),.35)
  basin.push(p(i));face(P(0,12,.35),p(i),p(i+1),0x307c8d,8)
 }
 hit(basin,0,false,true)
 const hull=(u,h,side)=>P(u+(h-8)*u*.005,side*(11.8-.21*(10-h))*sqrt(max(0,1-(u/83)**4)),h+max(0,u/83)**4*3)
 const edge=[]
 for(let s of [-1,1]){
  for(let j=0;j<44;j++){
   let u=(s>0?j:44-j)*166/44-83,b=u+s*166/44
   edge.push(hull(u,10,s))
   for(let [l,h,c] of [[-3,1.38,0x863c32],[1.38,1.69,0x263e53],[1.69,9.7,0xe8dfcd],[9.7,10,pearl]])
    quad(hull(u,l,s),hull(b,l,s),hull(b,h,s),hull(u,h,s),tint(c,.95+.09*cos((u-23)/42)))
   quad(hull(u,10,s),hull(b,10,s),hull(b,10,0),hull(u,10,0),0xad855a)
   if(near){
    bar(hull(u,10,s),hull(u,11,s),.061,pearl,4)
    bar(hull(u,11,s),hull(b,11,s),.078,pearl,4)
    for(let h of [5,7.8]){
     let q=hull(u,h,s);q[0]+=.09*s*sin(.96);q[2]-=.09*s*cos(.96)
     oval(...q,.36,.38,.36,ink,7)
    }
   }
  }
  for(let j=0;j<4;j++){
   const y=10+j*3.25,w=115-j*10,v=(9.7-.65*j)*s
   if(s===1)slab(-7,0,y,w,abs(v)*2,3.25,pearl)
   slab(-7,v+s*.05,y+.81,w-.56,.23,1.57,0x243d49)
   slab(-7,v+s*.18,y+2.9,w+1,.61,.24,gold,4)
   if(near)for(let u=-w/2;u<w/2;u+=2.4)slab(u-7,v+s*.22,y+.72,.33,.38,2.1,pearl)
  }
  slab(49,10*s,10,21,.5,3.51,pearl)
  sign('明华轮',49,10.35*s,10.53,2.4,0x473929,0)
  if(near)for(let i=-2;i<=2;i++){
   oval(...P(-10+i*13,10.9*s,18.2),3.12,.89,3.1,0xe89232,10)
   beam([-9+i*13,8*s,17],[-9+i*13,12*s,20],.12,pearl)
  }
  for(let u of [-54,41,64]){
   const h=u===41?33:26
   beam([u,0,10],[u,0,h],.39,pearl,0,.097)
   beam([u,-5,h-2],[u,5,h-2],.09,steel)
   line(t=>P(u-(u===41?94:20)*t,0,h-9*t+11*t*t-12*t),18,.056,0xffd890,4)
  }
 }
 if(near)for(let j=0;j<48;j++){
  const t=j/48,h=33-9*t+11*t*t-12*t
  const u=41-94*t
  beam([u,0,h],[u,0,h-.5],.032,ink)
  oval(...P(u,0,h-.63),.19,.26,.19,j%3?0xffbd68:0xff715a,6,4)
  for(let s of [-1,1])beam([u,s*10.7,13.2],[u,s*10.7,14.34],.048,pearl)
 }
 hit(edge,20)
 for(let i of [-1,1]){
  const u=-14+12*i
  beam([u,0,22],[u-1.9,0,29],2.85,brass,0,2.49)
  beam([u-1.9,0,29],[u-2.21,0,30.3],2.52,ink)
 }
 if(near)for(let i=-9;i<=9;i++){
  const u=i*5,v=29+4*cos(i*.3)
  line(t=>P(u,v-5*t,.35+(4+12*cos(i*.68)**2)*4*t*(1-t)),12,.12,i%3?0x8adfff:0xfab875,4)
 }
}
function convention({P,slab,solid,line,beam,near,sign,text,tree}){
 solid(0,0,-4,526,267,26,0x74909f,45)
 solid(0,0,21,358,68,34,0x5c7c90,45)
 for(let s of [-1,1]){
  slab(0,35*s,41,369,3,2,pearl)
  slab(0,37*s,53,369,4,1,pearl)
  slab(0,0,55,370,80,1.87,steel)
  for(let j=-4;j<=4;j++){
   const u=j*58
   const pt=(a,b)=>P(u+29*a,s*(35+106*b),29+9*(1-a*a)+2*cos(b*PI))
   for(let i=-6;i<6;i++)for(let k=0;k<4;k++){
    const a=i/6,b=k/4,c=a+1/6,d=b+.25
    quad(pt(a,b),pt(c,b),pt(c,d),pt(a,d),abs(i%4)===1?0x8da5b3:0xc4cfd2,50)
    if(near)bar(pt(a,b),pt(a,d),.15,pearl,4)
   }
   line(t=>pt(t*2-1,1),16,.86,pearl)
   for(let q of [-1,1])beam([u+q*25,138*s,-2],[u+q*29,141*s,28],1.3,pearl)
   if(near)for(let b=0;b<4;b++)slab(u-24+b*14,134*s,0,1.24,3,29,pearl)
  }
  sign('深圳会展中心',0,38*s,43,8,0xffe29c)
  if(near)for(let i=-12;i<=12;i++)tree(i*19,s*151,16)
 }
}
function culture({P,z,slab,solid,sign,beam,line,near,tree}){
 const library=z<-7800
 const fill=library?0x6d8e99:0x996635
 solid(0,-6,-3,123,53,39,fill,45)
 for(let s of [-1,1])slab(59*s,-6,0,12,58,41,library?0xd3d8d4:0x673a31)
 // Folded glass bays and their visible space frame
 const pt=(i,t)=>P(-56+i*14,20+11*(1-t)+4*cos(i*PI)*t,1+t*(34+5*cos(i*PI)))
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  const a=pt(i,j/8),b=pt(i+1,j/8),c=pt(i+1,(j+1)/8),d=pt(i,(j+1)/8)
  quad(a,b,c,d,tint(library?0x5486a0:0xb97c36,i%2?1:.65),51)
  if(near){
   bar(a,b,.14,pearl,4);bar(a,d,.25,steel,4);bar(a,c,.09,gold,4,.09,4)
   for(let l=1;l<5;l++)bar(pt(i+l/5,j/8),pt(i+l/5,(j+1)/8),.078,ink,4)
  }
 }
 for(let i=-4;i<=4;i++)beam([13*i,33,0],[13*i,33,9],.41,steel)
 slab(0,31,8.1,103,9,.73,pearl)
 sign(library?'深圳图书馆':'深圳音乐厅',0,35.9,8.8,2.11,gold)
 if(near)for(let i of [-1,1])tree(i*57,38,12)
}
function museum({P,slab,solid,near,line,sign}){
 solid(0,-14,-3,113,86,36,0x7f888f,50)
 const curve=(s,t)=>P(10+s*55+9*t,68-72*t-13*s*s,3+37*(1-s*s)+7*t)
 for(let i=-16;i<16;i++)for(let j=0;j<9;j++){
  let a=i/16,b=(i+1)/16,c=j/9,d=(j+1)/9
  quad(curve(a,c),curve(b,c),curve(b,d),curve(a,d),tint(0xaab3b9,1-.24*a),50)
  if(!j){
   const below=s=>P(10+s*50,57-15*s*s,1+33*(1-s*s))
   quad(curve(a,0),curve(b,0),below(b),below(a),0x727984,50)
   quad(below(a),below(b),P(10+b*50,39,1),P(10+a*50,39,1),ink,45)
  }
 }
 for(let s of [-1,1]){
  const a=P(18*s,66,0),b=P(49*s,60,0),c=P(75*s,51,37),d=P(34*s,68,45),e=P(54*s,-54,40)
  quad(a,b,c,d,s===1?0xb6babb:0xe2e1d9,50)
  face(c,d,e,pearl,50);face(a,d,e,0x848c92,50);face(b,c,e,steel,50)
 }
 slab(0,63,-1,47,19,1.3,0xc1bcae,39)
 sign('当代艺术与城市规划馆',4,64,.42,2.23,scarlet,0)
}
function exchange({slab,solid,beam,near,sign,roof,local,D}){
 solid(0,-11,-3,56,56,249,0x434e57,45)
 slab(0,0,35,166,131,29,0x4e5d68,45)
 slab(0,0,35,167,132,1.42,0x302d2b)
 slab(0,0,63,168,133,1.3,steel)
 if(near)roof(local,0,0,64.3,166,131)
 for(let j of [-1,1]){
  for(let i=-4;i<=4;i++){
   slab(i*6.95,-11+j*28,0,.65,.95,246,steel)
   slab(j*28,-11+i*6.95,0,.95,.65,246,steel)
  }
  for(let i=0;i<=31;i++){
   const h=65+i*5.8
   slab(0,-11,h,57,57,.35,steel)
  }
  if(D<1800)for(let i=-14;i<14;i++){
   const u=i*5.9
   beam([u,j*66,36],[u+5.9,j*66,62],.26,steel)
   beam([u,j*66,62],[u+5.9,j*66,36],.24,steel)
  }
 }
 slab(0,66.1,43,49,.55,9,ink)
 sign('深圳证券交易所',0,66.5,47.4,6.5,pearl)
}
function seg({P,slab,beam,ring,hit,D,sign}){
 const levels=[[25,60,31],[60,221,24],[221,258,22],[258,280,21],[280,292,17]]
 for(let [a,b,r] of levels){
  const p=ring(0,0,a,r,r,b-a,0x456274,47,r,r,8)
  if(a===60)hit(p,292)
  for(let i=0;i<8;i++){
   const x=r*cos(i*PI/4),z=r*sin(i*PI/4)
   beam([x,z,a],[x,z,b],1.11,pearl)
   if(D<1600)for(let j of [-1,1])beam([x+j*z*.117,z-j*x*.117,a],[x+j*z*.117,z-j*x*.117,b],.4,steel)
  }
  ring(0,0,b-1.8,r+1,r+1,1.9,pearl,0,r+1,r+1,8)
 }
 if(D<1700)for(let i=0;i<8;i++){
  const p=(j,h)=>[22*cos(PI*j/4),22*sin(PI*j/4),h]
  for(let h of [261,266,271])beam(p(i,h),p(i+1,h),.33,0x76ddff,4)
 }
 for(let s of [-1,1])beam([s*11,0,290],[s*11,0,355],.56,steel,0,.13)
 slab(-7,31.4,45,25,.48,6.3,pearl)
 sign('赛格广场',-7,31.8,46,4,ink,0)
}
function boutiques(f,w,v,b){
 const ids=w===108?[51,36,56,59,37,57,49]:w===90?[33,39,46,34,31,32,52]:[46,31,33,25,32,48,43]
 for(let i=-3;i<=3;i++)boutique(f,i*w/7,v+(w===90?3.15:0),b,w/7-.24,ids[i+3])
}
function upper(f){
 const {P,slab,solid,sign,text,near,tree}=f
 solid(0,0,-2,231,43,22,0xbdbab0,47)
 slab(0,22,8,232,2,1.5,0xd3be9d)
 sign('深业上城',0,23.21,14.55,4.7,pearl)
 boutiques(f,193,22,0)
 const colors=[0xc04d2f,0xefae42,0xe2e1d7,0xda7838,0xa7362d,0xd8a35f,0xeae7da]
 for(let i=-5;i<=5;i++){
  for(let s of [-1,1]){
   let u=i*20+s*1.4,v=s*13,h=11+((i+7)*5+s*3)%7
   solid(u,v,20,17.9,14,h,colors[(i+9+s)%7])
   slab(u,v+s*7.1,22.2,13,.54,5,ink,45)
   slab(u,v-s*7.1,20,11,.37,6,glass,45)
   slab(u+4,v-s*7.15,27,4,.6,2,ink)
   for(let j of [-1,1])slab(u+j*3,v-s*7.42,20,.19,.27,6,steel)
  }
  if(near){
   for(let s of [-1,1]){
    slab(i*20,5.9*s,20.1,14,.18,.25,ink)
    slab(i*20,5.92*s,25.9,16,.19,.09,gold,4)
    slab(i*20+5,5.5*s,20,2.8,.78,.73,0x787578)
    bush(...P(i*20+5,5.5*s,20.8),1.02,0x577647)
    panel(f,i*20+1,s*5.39,26.63,5.72,1.07,[31,46,33,32,43][(i+5)%5],s>0?PI:0)
    panel(f,i*20-4,s*5.48,21.13,3.87,3.87,88+(i+5)%7,s>0?PI:0)
    slab(i*20+1,s*5.45,25.81,13,.78,.12,gold,4)
   }
  }
  if(i%3===0){
   slab(i*20,0,25,8,13,4.3,colors[(i+8)%7])
   if(near)f.roof(f.local,i*20,0,29.3,8,13)
  }
  if(near)tree(i*20,30,13)
 }
}
function loftTower({slab,solid,D,x}){
 const h=x===-12162?388:299,w=h>300?55:62,d=h>300?55:39
 solid(0,0,-2,w,d,h+2,0x376074,45)
 for(let b of [h*.32,h*.61,h*.89,h-2])slab(0,0,b,w+1,d+1,2,steel)
 for(let s of [-1,1])for(let j=-1;j<=1;j+=D<2300?.1:.5){
  slab(w*j/2,s*d/2,0,.5,.88,h,steel)
  slab(w*s/2,d*j/2,0,.88,.42,h,steel)
 }
}
function mixc(f){
 const {slab,solid,ring,sign,text,near,tree}=f
 solid(0,-3,-2,190,112,32,0xc7bfb0)
 slab(0,48,0,198,24,12,0x688591,45)
 for(let i=-2;i<=2;i++){
  slab(i*37,54,11,36,22,17,0xd2c8b7,50)
  if(near)for(let j=0;j<19;j++)slab(i*37,65.1,11+.89*j,36,.33,.12,0x847a6f)
 }
 ring(41,52,-1,19,22,32,0x6995a9,45)
 for(let h=6;h<32;h+=5)ring(41,52,h,19.33,22.33,.56,pearl,0,19.33,22.33,40,false)
 slab(64,58,0,4,24,42,0xc36e4a);slab(64,10,38,4,114,4,0xc36e4a)
 slab(39,74.27,13,30,.4,4,ink)
 text('THE MIXC',39,74.6,13.73,2.56,pearl)
 sign('万象城',-32,65.64,19,5.32,brass,0)
 boutiques(f,108,60,-.1)
 if(near)for(let i=-6;i<=6;i++)tree(i*14,80,13+i%3)
}
function uniwalk(f){
 const {slab,solid,ring,beam,near,tree,sign,text,line,P}=f
 solid(0,0,-3,333,125,30,0xbeb9ad,47)
 // Slim towers flank the rounded glass atrium.
 for(let s of [-1,1]){
  solid(s*74,49,26,36,33,155,0x3e799c,45)
  for(let i=-6;i<=6;i++)slab(s*74+2.87*i,65.7,27,.4,.6,154,steel)
  slab(s*74,49,143,37,34,2.2,ink)
 }
 slab(0,0,23,333,127,4,0xd0c9bc,50)
 ring(0,53,-2,63,38,34,0x768b91,45)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++)ring(0,53,5+i*7,64,39,.74,pearl,0,64,39,64,false)
  slab(s*42,82,9,33,2,15,ink)
  slab(s*42,83.1,10,31,.25,13,s<0?0x2668a2:0xa23c2e,4)
  text(s<0?'UNIWALK':'BAO AN',s*42,83.36,15,3,pearl)
  line(t=>P(s*(19+9*cos(PI*t)),103+6*sin(t*PI),15*sin(t*PI)),24,1.9,steel)
 }
 sign('壹方城',0,92,18.3,5.72,pearl)
 boutiques(f,90,87,0)
 if(near)for(let i=-10;i<=10;i++)tree(i*14,109,15+i%3)
}
function elephant(f){
 const {P,slab,solid,beam,sign,line,near,tree,ring}=f
 for(let i=-2;i<=2;i++)boutique(f,13*i,14.13,0,12.64,[56,32,51,31,36][i+2])
 solid(0,0,-2,65,27,17,0x5a7889,45)
 for(let i=-17;i<=17;i++)slab(i*1.84,13.97,6.1,.67,.73,6.9,i%2?brass:0x8b6048)
 slab(0,14.1,13,66,1.31,1.72,ink)
 sign('万象天地',-8,14.91,13.9,1.48,pearl)
 const grey=0x929da5
 oval(...P(1,7,18.7),3.75,3.47,5.8,grey,18)
 oval(...P(1,12,19.5),3.26,3.06,3.35,0x9caab0,18)
 for(let s of [-1,1]){
  oval(...P(1+s*2.98,12.7,19.72),1.56,3.22,1.38,grey,15)
  oval(...P(1+s*1.43,14.94,19.65),.24,.31,.26,ink,10)
  beam([1+1.56*s,14.5,18.95],[1+s*1.6,16,17.62],.32,pearl,0,.057)
  for(let v of [5,11])beam([1+2*s,v,14.96],[1+2*s,v,18],.78,grey)
 }
 const trunk=t=>P(1+.46*sin(5*t),14.5+2.6*t,19.6-8*t)
 for(let i=0;i<16;i++)bar(trunk(i/16),trunk((i+1)/16),1.11-i*.037,i%2?grey:0x84939a,9,1.08-i*.037)
 line(t=>P(.56,17.1+5.2*t,11.63-11.16*t*t),18,.17,0xb3ecff,4)
 ring(0,22,0,13,5,.38,0x418aa5,8)
 if(near)for(let i=-8;i<=8;i++){
  line(t=>P(i*1.42,24-t*3,.37+(3+11*cos(i)**2)*t*(1-t)),10,.1,0xcbfaff,4)
 }
}
function sports({P,ring,slab,beam,near,hit}){
 slab(0,0,-1,78,115,1.32,0x4c9565)
 for(let j of [-1,1])for(let i of [-1,1]){
  slab(34*j,0,.34,.24,106,.05,pearl)
  slab(0,53*i,.34,68,.24,.05,pearl)
 }
 ring(0,0,-1,96,121,26,0x899da8,45,102,126,64,false)
 for(let j=0;j<12;j++)ring(0,0,1+j*2.5,43+j*3,62+4*j,2.5,j%2?0x296699:0x4a88b9,0,46+j*3,66+4*j,64,false)
 for(let j=0;j<8;j++)ring(0,0,26+16*sin(j*PI/16),102-j*6,126-j*6,16*(sin((j+1)*PI/16)-sin(j*PI/16)),j===7?steel:pearl,50,96-j*6,120-j*6,72,false)
 if(near)for(let i=0;i<80;i++){
  const a=i*T/80,c=cos(a),s=sin(a)
  beam([99*c,124*s,-1],[103*c,127*s,26],.78,pearl)
  beam([103*c,127*s,26],[54*c,78*s,42],.34,steel)
  beam([43*c,62*s,1],[79*c,110*s,31],.42,pearl)
 }
}
function hanking({P,slab,solid,beam,near,D}){
 solid(-15,0,-2,72,52,28,0x345165,45)
 solid(18,0,26,40,52,332,0x497484,45)
 solid(-12,14,36,20,24,297,0x294450,45)
 for(let i of [-1,1]){
  slab(36,i*26,0,3,2,359,pearl)
  slab(-1,i*26,27,1,2,332,steel)
  if(D<2400)for(let j=0;j<28;j++)slab(j*1.36,i*26,26,.22,.78,332,steel)
  beam([-22,8*i,4],[-6,16*i,82],1.34,pearl)
 }
}
function expo({P,slab,solid,line,beam,sign,D}){
 solid(0,0,-5,79,1740,37,glass,45)
 slab(0,0,32,54,1740,1.2,steel)
 for(let s of [-1,1])for(let i=-4;i<=4;i++){
  const v=i*188
  solid(s*149,v,-4,217,176,27,0x78919d,45)
  for(let j=0;j<9;j++){
   const u=s*(51+j*24),c=[0x5c9da9,0x6aa9b3,0x8fb5bf,0xadb8c2,0xb9b6a8,0xd7af80,0xd58754,0xd47740,0xb66339][i+4]
   slab(u,v,23,23.84,177,3.1,j%2?pearl:c,50)
   if(D<1800)for(let k=-2;k<=2;k++)slab(u,v+k*33,26,18,2.9,.5,0x8298a8)
  }
  if(D<1900)for(let k=-4;k<=4;k++)beam([s*257,v+k*18,0],[s*257,v+k*18,25],.92,pearl)
 }
 for(let i of [-1,1]){
  slab(0,390*i,31,168,110,9,pearl,50)
  sign('深圳国际会展中心',0,446*i,35.4,8,ink,0)
 }
}
