import {quad,tint} from './engine.js?v=23'
import {frame} from './frames.js?v=26'
import {label,bar,box,pole,bush,oval} from './losangeles.js?v=23'
const {abs,min,max,atan2,hypot,PI,sin,cos}=Math
const pearl=0xe6e4da,bronze=0xb17950,ink=0x253345,slate=0x536775,glow=0xffda86
// Office, mall, apartment, industrial and institutional fronts differ both in
// material response and in the projection of their structural elements.
export function streetWall(a,b,len,cx,cz,ground,top,cat,name,D,shop,style){
 const dx=b[0]-a[0],dz=b[2]-a[2],x=(a[0]+b[0])/2,z=(a[2]+b[2])/2
 const out=(x-cx)*dz-(z-cz)*dx<0?-1:1
 const angle=atan2(out*dz,out*dx),{P,slab,sign}=frame(x,ground,z,angle),u=len/2,H=top-ground
 const front=(s,t,y,h,v,c,k=0)=>quad(P(s,v,y),P(t,v,y),P(t,v,h),P(s,v,h),c,k)
 const hqb=abs(x+10635)<155&&abs(z+8030)<452
 const old=abs(x+7310)<349&&abs(z+7930)<243
 const mall=cat===1||hqb||old,glass=abs(dx)>abs(dz)?45:35
 if(H<6||len<6)return
 if(D<215&&len>8){
  front(-u,u,H-.63,H+.08,.095,0xc5c6c0)
  if(cat===3&&D<104){
   for(let j=5;j<H-2&&j<39;j+=3.15){
    front(-u,u,j,j+.26,.48,0xe3dacc)
    quad(P(-u,.01,j),P(u,.01,j),P(u,.49,j),P(-u,.49,j),0x756d64)
    if(D<56)for(let l=-u+2;l<u-1;l+=10){
     slab(l,.33,j+.35,.91,.46,.56,pearl)
     front(l-.33,l+.04,j+.41,j+.8,.57,0x69777b)
    }
   }
  }else if(cat===4){
   for(let l=-u+1;l<u-6;l+=9){
    front(l,l+5.7,0,4.6,.36,slate)
    for(let k=1;k<11;k++)front(l,l+5.7,.43*k,.43*k+.066,.38,0x89929a)
    slab(l+2.85,.84,4.7,6.1,1.9,.27,0x36789d)
   }
  }else if(cat===2&&H>24){
   for(let i=-u+.35;i<u;i+=max(4.4,len/14))front(i,i+.21,4,H,.24,0xbbcbcc)
   slab(0,1.19,4.5,min(20,len*.84),2.56,.29,0x7192a1)
   slab(0,2.43,4.38,min(20,len*.84),.14,.25,pearl)
   for(let i of [-1,1])bar(P(i*len*.22,.22,6.3),P(i*len*.22,2.39,4.56),.052,slate,4)
  }
 }
 if(!mall&&cat!==5&&cat!==2)return
 if(len<9||D>329)return
 let deck=min(H-.4,mall?(old?11:18):7.9)
 const c=old?0xc8a181:hqb?(x<-10640?0xc38e65:0xd4d9db):[0xd5b795,0xb58968,0xd4d0c7,0x8897a1,0x988d85][style]
 if(mall&&deck>6){
  front(-u,u,3.92,deck,.38,c)
  for(let l=-u;l<u-.15;l+=max(3.66,len/21))front(l,l+.095,4,deck,.42,tint(c,.63))
  for(let h=5.42;h<deck;h+=3.49){
   front(-u,u,h-.18,h,.43,old?0x753827:slate)
   if(old||hqb&&x>-10640)front(-u+.3,u-.3,h,min(h+1.53,deck),.46,0x2c4555)
  }
  const edge=old?0x982f22:bronze
  slab(0,.95,4.04,len,2.12,.42,old?0x403f40:c)
  front(-u,u,4.09,4.19,2.026,glow,4)
  if(old){
   for(let l=-u+1.4;l<u-1.35;l+=6.1){
    const [U,Y,V]=P(l,2.26,3.55)
    pole(U,Y,V,.032,.54,slate,4)
    oval(U,Y-.33,V,.34,.45,.34,0xde4727,7)
    pole(U,Y-.97,V,.066,.31,glow,6)
   }
   if(len>13&&D<100){
    const color=[0xad281f,0xf19126,0x287d80,0x144c87,0x52296a][style]
    slab(u-2,1.09,4,1.66,2.8,6.4,color)
    for(let j=0;j<4;j++)sign('东门老街'[j],u-2,2.52,9.29-j*1.43,1.02,pearl)
   }
   for(let j=-u+1;j<u;j+=5.2)slab(j,.54,.1,.26,1,deck,edge)
   for(let i of [-1,1])bar(P(i*u,.78,deck+1.4),P(i*(u-3),1,deck),.27,0x5e4436)
   slab(0,.67,deck,len,1.89,.45,ink)
  }
  if(D<114&&len>18){
   for(let j=-u+4.5;j<u-2.8;j+=12.9){
    slab(j,3.55,.09,2.7,.87,.63,old?0x8d5540:0x827d76)
    for(let i=-1;i<=1;i++){
     bush(...P(j+i*.75,3.53,.57),.52,0x44704a)
     oval(...P(j+i*.81,3.47,.99),.24,.14,.26,old?0xd64239:0xc74e88,5)
    }
   }
  }
  if(D<182&&len>12){
   if(!shop)for(let i=-u+.8;i<u-4.5;i+=5.8){
    front(i,i+4.96,.24,3.72,.32,0x182d36)
    front(i+.2,i+4.75,1,2.91,.39,0x39515b)
    front(i+.22,i+4.77,2.79,2.86,.42,glow,4)
    front(i+2.39,i+2.52,0,3,.49,pearl)
    front(i,i+4.96,3.06,3.92,.51,[0xa63024,0x1a5753,ink,0x284883][Math.abs(Math.floor(i))%4])
    if(D<61)label((old?['TEA','CAFE','BAKE','MODE']:hqb?['CAMERA','DIGITAL','AUDIO','MOBILE']:['STUDIO','COFFEE','STORE','BAKERY'])[abs(Math.floor(i))%4],...P(i+2.4,.56,3.28),.4,pearl,angle)
   }
   // Colour-block posters and backlit frames are original artwork.
   if(len>22&&deck>10)for(let j of [-1,1]){
    let x=j*u*.71,w=min(5.2,u*.17),h=min(deck-1,13)
    const poster=[0x157ca5,0xbe4938,0x34669e,0x1a374f,0x276957][(style+(j+1))%5]
    front(x-w-.2,x+w+.2,5.2,h+.2,.5,pearl)
    front(x-w,x+w,5.4,h,.52,poster)
    for(let i=0;i<3;i++)quad(P(x-w*.8,.54+i*.02,6+i),P(x+w*.05,.54+i*.02,5.9+i),P(x+w*.73,.54+i*.02,h-2.7+i),P(x-w*.19,.54+i*.02,h-2.3+i),[0xe8c59b,pearl,0x72c9d0][i])
   }
  }
 }
 if(name&&D<min(232,32+len*2.7)&&len>13){
  let s=min((mall?2.3:1.13),len*.51/(name.length*1.12),max(.4,(deck-4.9)*.45)),o=mall?(deck+4.5)*.5:5.94
  if(o+s>H)return
  slab(0,.55,o-.82*s,min(len*.6,(name.length+1)*1.15*s),.19,s*1.64,old?0xa52c19:ink)
  sign(name,0,.693,o,s,old?glow:pearl)
 }
}
export function shoppingStreet(H,dist){
 const x=-10641,z=-7851
 if(dist(x,z)>710)return
 const paving=(u,v)=>[x+u-v*.018,H(x+u-v*.018,z+v)+.19,z+v]
 for(let v=-650;v<295;v+=4){
  if(abs(v)<6||abs(v+344)<7)continue
  for(const [l,r,c] of [[-20,-8,0xbeb5a7],[-8,8,0xd2c6b9],[8,20,0xbeb5a7]]){
   quad(paving(l,v),paving(r,v),paving(r,v+4),paving(l,v+4),c,39)
  }
 }
 // Zhenxing Road. The flower beds at either end of the sunken shopping
 // walkway are sloped, with stone edging, dark handrails and round bollards.
 for(let sign of [1,-1]){
  for(let i=-8;i<=8;i++){
   const [a,y,b]=paving(i*1.99,sign*9.6)
   if(i%2===0){
    pole(a,y,b,.52,.72,0x8d8176,8,.77)
    oval(a,y+.81,b,.81,.31,.75,0x35643e,9)
    if(dist(a,b)<71){
     for(let k=0;k<19;k++){
      const f=k*2.39996,r=.15+.51*(k%5)/4
      const u=a+sin(f)*r,v=b+cos(f)*r,h=y+1.11-.23*r
      oval(u,h,v,.151,.125,.154,k%3?0x477440:0x6f974f,4)
      oval(u,h+.106,v,.075,.052,.076,[0xdb6589,0xeb8d9b,0xa93b67][k%3],4)
     }
     if(i%4===0){
      pole(a,y+1,b,.054,.81,0x68553f,6)
      oval(a,y+1.91,b,.67,.57,.69,0x3b6945,9)
      for(let k=0;k<31;k++){
       const f=k*2.4,g=k*.1
       oval(a+.62*cos(f)*sin(g),y+1.93+.5*cos(g),b+.61*sin(f)*sin(g),.158,.162,.146,k%6?0x4c7d43:0xaa416d,5)
      }
     }
    }
   }else {oval(a,y+.36,b,.34,.34,.34,0xb7aca2,12);pole(a,y,b,.29,.12,0x93867d,11)}
  }
  for(let s of [-1,1]){
   let u=x+s*9.85,v=z+sign*14,y=H(u,v)
   const {P,slab}=frame(u,y,v,sign*PI/2)
   for(let i=0;i<22;i++){
    let h=.47+i*.225
    slab(i*.72,0,-.14,.76,5.06,h+.1,0xa4acaf)
    if(s>0){
     slab(i*.72,0,h-.02,.77,4.73,.26,0x43683b)
     for(let j=-5;j<=5;j++){
      const k=Math.round(2+1.4*sin(i*.48)+.32*j)
      const c=[0x5d723a,0x923548,0xe17e28,0xbea132,0x782944,0x466731][(k+6)%6]
      const q=P(i*.72,j*.412,h+.29)
      if(dist(u,v)<100){
       oval(...q,.325,.21,.496,c,5)
       for(let f of [-1,1])oval(q[0]+.11*f,q[1]+.19,q[2]+.09*f,.098,.083,.14,tint(c,1.25+.16*f),4)
      }else if(dist(u,v)<255)slab(i*.72,j*.412,h+.16,.76,.47,.21,c)
     }
    }
    else slab(i*.72,0,h-.06,.73,4.7,.16,0xd6d7d5)
   }
   for(let j of [-1,1]){
    if(dist(u,v)<164)for(let l=0;l<=15;l+=1.5){
     bar(P(l,j*2.56,.34+l*.313),P(l,j*2.56,1.12+l*.313),.036,pearl,4)
    }
    quad(P(0,j*2.55,.34),P(15.6,j*2.55,5.21),P(15.6,j*2.55,5.99),P(0,j*2.55,1.12),0x6497ae)
    bar(P(0,j*2.56,1.14),P(15.6,j*2.56,6.03),.09,ink)
   }
  }
 }
}
