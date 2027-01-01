import {frame} from './frames.js?v=21'
import {quad,face,tint} from './engine.js?v=14'
import {bar,pole,box,palm,bush,label} from './losangeles.js?v=14'
const {PI,sin,cos,abs,min,max,hypot}=Math
const white=0xebebe5,silver=0xc0cbd0,cyan=0x58849a,dark=0x274156,gold=0xc18659,red=0xc62a22
const beam=(a,b,r,c=white)=>bar(a,b,r,c,5)
function north(H,D,local){
 const x=-16556,z=-868,y=H(x,z),a=.745
 const {P,slab,roof,sign}=frame(x,y,z,a)
 // Through tracks run NW–SE, with the square at the NE end of the concourse.
 for(let s of [-1,1])for(let i=0;i<12;i++){
  const u=(i-5.5)*22,v=187*s,h=12.7
  for(let f of [-1,1]){
   quad(P(u,v-69,h),P(u+f*11,v-69,h-1.7),P(u+f*11,v+69,h-1.7),P(u,v+69,h),f>0?white:silver)
   if(D<1300)beam(P(u+f*10,v-69,h-1.6),P(u+f*10,v+69,h-1.6),.32)
  }
  for(let b of [-49,0,49])slab(u,v+b,-1,1.05,1.2,h+1,silver)
  if(D<820)roof(local,u,v,h,22,138)
 }
 slab(0,0,14,366,204,2.6,0x979992)
 slab(0,0,16.5,351,193,21,cyan,45)
 for(let s of [-1,1]){
  for(let u=-175;u<=175;u+=10){
   slab(u,s*98,14,.88,1.5,23,silver)
   if(D<1580)beam(P(u,s*98,14),P(u+5,s*98,36),.29)
  }
  for(let v=-98;v<=98;v+=14){
   slab(s*185,v,-2,2.15,2.15,37,white)
   beam(P(s*185,v,15),P(s*199,v,31),.59)
   beam(P(s*185,v,15),P(s*175,v,31),.59)
  }
  slab(s*185,0,29,44,214,1.15,silver)
  if(D<1150){
   const end=frame(...P(s*205,0,0),s===1?a+PI/2:a-PI/2)
   end.sign('深圳北站',0,1,40,8.2,red,0)
   label('SHENZHEN NORTH',...end.P(0,1.1,31.3),3.5,dark,s===1?a+PI/2:a-PI/2,0)
  }
 }
 const R=(u,v)=>P(u,v,38+7*cos(u*.01)+1.55*cos(v*PI/112)+.62*sin(v*.27))
 for(let u=-205;u<205;u+=10)for(let v=-112;v<112;v+=8){
  quad(R(u,v),R(u+10,v),R(u+10,v+8),R(u,v+8),v%24?white:0xd6dcde)
  if(abs(v)===112||v===104){
   let b=v===104?112:-112
   quad(R(u,b),R(u+10,b),P(u+10,b,34),P(u,b,34),silver)
  }
  if(abs(u)===205||u===195){
   let e=u===195?205:-205
   quad(R(e,v),R(e,v+8),P(e,v+8,29),P(e,v,29),white)
  }
 }
 if(D<1050)roof(local,0,0,45,410,224)
 // Barrel-vaulted east plaza pedestrian canopies and timber planters.
 for(let s of [-1,1]){
  for(let u=204;u<416;u+=7){
   const green=(b,v)=>{let [a,,c]=P(b,v*s,0);return [a,H(a,c)+.21,c]}
   for(let [l,r,col] of [[0,8,0xcdbfab],[8,28,0x619144],[28,49,0xc7bbac],[49,75,0x508456]]){
    quad(green(u,l),green(u,r),green(u+7,r),green(u+7,l),col)
   }
   const [a,b,c]=green(u,12)
   if(D<1140){bush(a,b,c,1.92,0x3c744d);bush(...green(u,25),2.12,0x577742)}
   if(D<1010&&u%3===0){
    for(let v of [55,67]){let [a,b,c]=green(u,v);palm(a,c,10+v%4,b,false)}
   }
  }
  for(let i=0;i<8;i++){
   const u=208+i*13,v=s*36
   let Q=(w,t)=>P(w,v+6*cos(t),4+3.15*sin(t))
   for(let j=0;j<9;j++){
    let t=j*PI/9,t1=t+PI/9
    quad(Q(u,t),Q(u+13,t),Q(u+13,t1),Q(u,t1),j%2?0x90b7bc:0xa4c3c7)
    if(D<800){
     beam(Q(u,t),Q(u,t1),.17)
     beam(Q(u,t),Q(u+13,t),.075)
    }
   }
   for(let f of [-1,1])slab(u,v+f*6,-.5,.36,.36,4.67,white)
   const [X,,Z]=P(u,v+s*7,0),Y=H(X,Z)
   if(D<660){
    box(X,Y,Z,3.5,.87,1.32,0x855037);bush(X,Y+.6,Z,1,0x65954e)
   }
   const [A,,B]=P(u,v-s*14,0)
   if(D<1200)palm(A,B,8+i%3,H(A,B),false)
  }
 }
}
function terminal(H,D,local){
 const x=-38845,z=1127,a=.47
 const {P,slab,roof}=frame(x,H(x,z),z,a)
 // Long white vaulted spine, flared hall and transverse gate concourses.
 function vault(v0,v1,n,radius,peak,side=false){
  const point=(v,t)=>side?P(v,-468+radius(v)*cos(t),8+peak(v)*sin(t)):P(radius(v)*cos(t),v,9+peak(v)*sin(t))
  for(let j=0;j<n;j++){
   const a=v0+(v1-v0)*j/n,b=v0+(v1-v0)*(j+1)/n
   for(let i=0;i<20;i++){
    const t=PI*i/20,u=t+PI/20
    const Q=(f,k)=>point(a+(b-a)*f,t+(u-t)*k)
    quad(Q(0,0),Q(0,1),Q(1,1),Q(1,0),i<2||i>=18?cyan:i<8?0xd2dce1:white)
    if(D<2460&&i>1&&i<18&&(i+j)%3===0){
     // Hexagonal skylights inset in the double skin.
     const node=k=>{const p=Q(.5+cos(k*PI/3)*.36,.5+sin(k*PI/3)*.33);p[1]+=.49;return p}
     quad(node(0),node(1),node(2),node(3),0x8eafbb);quad(node(3),node(4),node(5),node(0),0x8eafbb)
    }
   }
   for(let s of [0,PI]){
    const V=point(a,s),W=point(b,s)
    quad(V,W,[W[0],W[1]-11,W[2]],[V[0],V[1]-11,V[2]],dark,side?45:35)
    if(D<1950)beam(V,[V[0],V[1]-10,V[2]],.79)
   }
   if(D<950){
    let v=(a+b)*.5
    roof(local,side?v:0,side?-468:v,peak(v)+9,side?b-a:radius(v)*2,side?radius(v)*2:b-a,true)
   }
  }
  for(let v of [v0,v1])for(let i=0;i<20;i++)
   face(point(v,PI*i/20),point(v,PI*(i+1)/20),side?P(v,-468,0):P(0,v,0),cyan,side?35:45)
 }
 const hall=v=>max(0,min(1,(v+137)/285))
 vault(-1140,232,85,v=>35+hall(v)**2*235,v=>13+hall(v)*25)
 vault(-350,350,42,()=>34,()=>14,true)
 for(let s of [-1,1]){
  for(let i=0;i<16;i++){
   const v=-1095+i*62
   if(abs(v+468)<50)continue
   slab(s*54,v,5,48,6,5,silver)
   slab(s*79,v,4,8,8,7,cyan)
   if(D<1800)slab(s*72,v,-1,2,2,6,dark)
  }
  for(let i=0;i<6;i++)slab((71+i*51)*s,-518,4,6,48,5,white)
 }
 slab(0,244,7.4,473,28,1.4,white)
 for(let u=-222;u<222;u+=12)slab(u,254,-2,1.2,1.3,10,white)
 if(D<1700){
  for(let i=-8;i<=8;i++){
   const u=25*i
   beam(P(u,255,2),P(u-9,255,16),.72)
   beam(P(u,255,2),P(u+9,255,16),.72)
   slab(u,254,16,24.96,11,.64,silver)
   slab(u,260,15.7,24.95,.41,.49,0x9be1ff,4)
   slab(u,258,10.8,6,.26,3.5,dark)
   label('T3',...P(u,258.22,11.35),2.23,white,a)
  }
  for(let s of [-1,1])for(let j=0;j<11;j++){
   const u=s*(104+j*10)
   slab(u,231,9.2,.43,17,17-j*.96,silver)
  }
 }
 if(D<1400)label('SHENZHEN',...P(0,236,20),12,white,a)
}
function tencent(H,D,local){
 const x=-26192,z=-10408,a=.024
 const {P,slab,roof,sign}=frame(x,H(x,z),z,a)
 for(let [u,v,w,d,h] of [[16,35,76,39,245.8],[-18,-32,74,41,194.8]]){
  slab(u,v,-2,w,d,h+2,0x7899a3,45)
  if(D<750)roof(local,u,v,h,w,d,true)
  for(let s of [-1,1]){
   const f=v+s*(d/2+.16)
   quad(P(u-w/2,f,0),P(u+w/2,f,0),P(u+w/2,f,h),P(u-w/2,f,h),s>0?0x86a3ad:0x7092a3,45)
   for(let j=-w/2;j<=w/2;j+=4.65){
    if(D<2300)beam(P(u+j,f,0),P(u+j,f,h),.24)
    if(D<940)for(let t=6;t<h-8;t+=12.3)if((Math.floor((j+44)*.7)+Math.floor(t/12.3))%4===1)
     quad(P(u+j,f+s*.19,t),P(u+j+3.9,f+s*.19,t),P(u+j+3.9,f+s*.19,t+8.1),P(u+j,f+s*.19,t+8.1),0xc0c9c8)
   }
   for(let j=-d/2;j<=d/2;j+=4.3)beam(P(u+s*w/2, v+j,0),P(u+s*w/2,v+j,h),.36)
  }
  slab(u,v,h,w-3,d-2,1.4,0xc6cfcb)
  slab(u,v,h+1.4,w*.48,d*.54,2.2,0x829398)
  if(D<1070)label('TENCENT',...P(u,v+d/2+.52,h-12),4.7,white,a)
 }
 for(let [h,t,w] of [[16,19,68],[102,19,61],[160,16,54]]){
  slab(0,0,h,w+27,94,t,0x754d39)
  if(D<860)roof(local,0,0,h+t,w+27,94)
  for(let s of [-1,1]){
   for(let j=-44;j<44;j+=2.2)slab(s*(w/2+13.5),j,h,.82,.64,t,gold)
   for(let y of [h,h+t])slab(0,0,y,w+28,95,.8,0xe0a474)
   for(let y=h+3;y<h+t-1;y+=4.1)slab(0,s*47.1,y,w+26,.74,2.3,dark)
  }
 }
}
export function signatures(H,dist,local){
 for(let [x,z,draw,range] of [[-16556,-868,north,2900],[-38845,1127,terminal,4900],[-26192,-10408,tencent,5250]]){
  const d=dist(x,z)
  if(d<range)draw(H,d,local)
 }
}
