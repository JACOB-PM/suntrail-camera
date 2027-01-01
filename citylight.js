import {shade} from './sunlight.js?v=14'
// Shared material IDs for CPU rasterisation and the WebGL surface program:
// 1 asphalt/sand, 4 luminous glass, 5 curtain wall, 6 masonry, 7 mirrored glass.
const {min,max,abs,floor,sqrt}=Math, sat=x=>max(0,min(1,x))
function smooth(noise,x,y){
 const i=floor(x),j=floor(y),l=(j&511)<<9,h=((j+1)&511)<<9,a=i&511,b=(i+1)&511
 const u=x-i,v=y-j
 return (1-v)*(noise[l+a]*(1-u)+noise[l+b]*u)+v*(noise[h+a]*(1-u)+noise[h+b]*u)
}
export function cityColor({W,H,F,ox,oy,pix,depth,sw,cw,sp,cp},cam,noise,mirror,litDepth=null){
 const L=cam.light,sea=cam.oceanSun,inv=1/F,E=cam.metro&&cam.env
 const horizon=oy+sp*F/max(.01,cp)
 const dawn=E?.sunX>0
 const cloud=E?.cloud||0,night=E?.night||0,flash=E?.flash||0
 const mist=E?1-.28*night-.46*E.blue:1
 for(let y=0,i=0;y<H;y++){
  const v=(oy-y)*inv,dy=sp+cp*v,c=cp-v*sp,sy=cam.y
  for(let x=0;x<W;x++,i++){
   if(litDepth&&litDepth[i]===depth[i])continue
   const color=pix[i],kind=255-(color>>>24),m=kind%10,u=(x-ox)*inv,dx=c*sw+u*cw,dz=c*cw-u*sw
   let r=color&255,g=color>>8&255,b=color>>16&255,lit=m===4
   if(depth[i]===0){
    const len=1/sqrt(1+u*u+v*v),h=dy*len
    const clouds=sat((r-93-83*max(0,.32-h))*.0075)
    if(E){
     const d=max(0,2-2*(dx*E.sunX+dy*E.sunY+.13*dz)*len)
     const t=sat((h-.025)*1.91),q=sat((h-.42)*2.05),glow=1/(1+26*d)
     const u=(1-sat(h*1.82))**3,blue=E.blue-night
     r=E.day*r+E.gold*(260-117*t-95*q+clouds*(84*t-26)+147*glow)+blue*(18+181*u+clouds*19)+night*(6+21*u+clouds*6)
     g=E.day*g+E.gold*(173-84*t+4*q+clouds*(86*t-37)+95*glow*glow)+blue*(34+66*u+clouds*18)+night*(13+24*u+clouds*7)
     b=E.day*b+E.gold*(84+95*t-25*q+clouds*45-36*glow*glow)+blue*(85+64*u+clouds*31)+night*(33+22*u+clouds*14)
     if(E.sunY>-.02&&d<.00136){r=315;g=270;b=211}
     const deck=(125+58*clouds+66*(1-t)-45*E.rain)*mist
     r+=(deck*.94-r)*cloud+flash*61;g+=(deck-g)*cloud+flash*70;b+=(deck*1.11-b)*cloud+flash*89
    }else if(L===1){
     const sx=cam.metro?dz*len-.13:(dx+(sea?-.26:.119)*dz)*len,sky=cam.metro?dy*len-.11:(dy+(sea?.125:-.277)*dz)*len
     const d=(cam.metro?-dx:sea?-dz:dz)>0?sx*sx+sky*sky:5
     const t=sat((h-.025)*1.91),q=sat((h-.42)*2.05),glow=1/(1+26*d),f=glow*glow
     r=260-117*t-95*q+clouds*(84*t-26)+147*glow
     g=173-84*t+4*q+clouds*(86*t-37)+95*f
     b=84+95*t-25*q+clouds*45-36*f
     if(d<.00138){r=315;g=272;b=182+50*(1-d/.00138)}
    }else if(L===2){
     const t=(1-sat(h*1.82))**3
     r=18+181*t+clouds*19;g=34+66*t+clouds*18;b=85+64*t+clouds*31
    }
   }else{
    const D=1/depth[i],px=cam.x+D*dx,py=sy+D*dy,pz=cam.z+D*dz
    let water=abs(py)<.009,blend=0,red=r,green=g,blue=b
    if(kind===50||kind===51){
     const sx=(px+.42*pz)*.52,sy=(py+.13*pz)*.78
     const k=.965+.07*noise[(floor(sx)&511)+((floor(sy)&511)<<9)]-(sx-floor(sx)<.03||sy-floor(sy)<.023?.19*sat((115-D)/88):0)
     r*=k;g*=k;b*=k
    }else if(kind>=30&&m===9){
     const j=pz*2.7,a=px*1.55+.5*(floor(j)&1)
     let k=.94+.1*noise[(floor(a)&511)+((floor(j)&511)<<9)]
     if(min(a-floor(a),j-floor(j))<.028)k-=.24*sat((56-D)/46)
     r*=k;g*=k;b*=k
    }else if(kind>=30){
     const wall=m===6,strip=m===7,h=kind>=40?px:pz
     const a=h/(wall?3.36:strip?2.5:1.52),j=py/(wall?3.15:strip?4.48:4.11)
     const ia=floor(a),ij=floor(j),u=a-ia,v=j-ij,e=min(u,1-u),n=noise[(ia&511)+((ij&511)<<9)]
     blend=.96*sat((D*inv-.18)*.895)
     if(wall){
      if(v<.065){r*=.57;g*=.57;b*=.57}
      else if(e>.12&&v<.79&&v>.22){
       if(e<.148||abs(u-.5)<.018||v>.77||v<.255){r=206;g=210;b=209}
       else{
        r=27+68*n;g=52+76*n;b=69+83*n
        if(u<.46&&n>.61||u>.66&&n<.24){r+=77;g+=54;b+=34}
        if(E?n>1-.32*E.lamp:L===2&&n>.68){r=255;g=186;b=109;lit=true}
       }
      }
     }else{
      const ref=sat(.34+dy*.71+py*.00065),k=.44+.19*n
      let f=ref<.16+.045*Math.sin(h*.066+py*.011)+noise[floor(h*.053)&511]*.23?.35:.55
      let l=L===1?max(0,1-abs(dz-.21)*1.24)**3:0
      r=r*k+(14+137*ref+104*l)*f;g=g*k+(39+162*ref+50*l)*f;b=b*k+(53+176*ref+12*l)*f
      if(v<(strip?.31:.165)){
       if(strip){r=red*1.14;g=green*1.14;b=blue*1.14}else{r*=.66;g*=.66;b*=.66}
      }else if(v<.197||v>.978){r*=.54;g*=.54;b*=.54}
      else if(E?n>1-.31*E.lamp:L&&n>(L===2?.69:.92)){r=252;g=169+75*n;b=103+83*n;lit=true}
      if(e<.026){r=40;g=59;b=72}
      if(e<.012||ia%5===0&&u<.062){r=178;g=196;b=200}
     }
    }else if(m===8){
     const wave=smooth(noise,px*1.62,pz*9.2)-.5
     const n=smooth(noise,px*5.12+.74*wave,pz*34.2+wave*2.8)
     const k=.92+(n-.5)*.17+.082*Math.sin(pz*15+px*1.83+wave*4)
     const glint=210*max(0,n-.77)
     r=r*k+4+glint;g=g*k+5+glint;b=b*k+15+glint;water=true
    }else if(m===9){
     const a=py*4,j=(kind>=20?px:kind>=10?pz:px+pz)*1.9+.5*floor(a)
     const l=a-floor(a)<.084||j-floor(j)<.037?1.38:.87+noise[(floor(j)&511)+((floor(a)&511)<<9)]*.23
     r*=l;g*=l;b*=l
    }else if(m>=5){
     const a=(kind>=20?px:kind>=10?pz:px+pz)*(cam.metro?.63:.91),j=py*(cam.metro?.302:.64),ia=floor(a),ij=floor(j)
     const n=noise[(ia&511)+((ij&511)<<9)]
     if(cam.metro)blend=.96*sat((D*inv-.18)*.895)
     const pane=a-ia< (m===6?.54:.92)&&j-ij<(m===6?.57:.83)
     if(pane){
      let k=.58+.29*n+.17*sat(py/55)
      if(m===6){r=42+23*n;g=76+29*n;b=96+42*n}
      else{r=r*k+16;g=g*k+27;b=b*k+40}
      if(E?n>1-.365*E.lamp:L&&n>(L===2?.635:.883)){r=255;g=154+100*noise[(ia+ij)&511];b=106+80*noise[ia&511];lit=true}
      else if(L===1&&m===7&&Math.sin(a*.44+.03*py)>.33){r+=101;g+=46;b+=6}
     }else if(m!==6){r*=.53;g*=.54;b*=.63}
    }else if(m>=1&&m<=3){
     const k=.934+.132*noise[(floor(px*14)&511)+((floor(pz*14)&511)<<9)]
     r*=k;g*=k;b*=k
    }
    if(!lit){
     const f=shade(px,py,pz)*(E?(.85-.57*E.blue)*(1-.71*cloud):L===2?.28:L===1?.94:.85)
     r*=1.035-.4*f;g*=1.02-.34*f;b*=.99-.21*f
    }
    const haze=cam.metro?min(.97,1-Math.exp(-D*.00031)):sat((D-27)/420)
    if(E){
     if(!lit){
      const sh=sat((r+g+b)/540),a=E.gold,d=E.day,l=E.blue-night
      const refl=water&&(dawn?dx>0:dx<0)?max(0,1-abs(dz/sqrt(1+u*u+v*v)-.13)*6)*119*(1-cloud):0
      r=r*(d+a*(.83+.33*sh)+l*.31+night*.139)+a*(19+refl)+5*l+2*night
      g=g*(d+a*(.63+.22*sh)+l*.37+night*.183)+a*(3+.57*refl)+7*l+3*night
      b=b*(d+a*.65+l*.54+night*.31)+a*(24+.16*refl)+23*l+11*night
      const grey=(r+g+b)/3
      r+=(grey*.85-r)*cloud*.52+flash*16;g+=(grey*.99-g)*cloud*.44+flash*19;b+=(grey*1.16-b)*cloud*.38+flash*29
     }
    }else if(L===1){
     if(!lit){
      let sh=sat((r+g+b)/540),p=sat(1-abs(dx-.26*dz)*4)
      const refl=cam.metro&&water&&dx<0?max(0,1-abs(dz/sqrt(1+u*u+v*v)-.13)*6)*119:water&&sea&&dz<0?p*(r*.96+45):0
      r=r*(.83+.33*sh)+19+refl;g=g*(.63+.22*sh)+3+.57*refl;b=b*.65+24+.16*refl
     }

    }else if(L===2){
     if(!lit){r=r*.31+5;g=g*.37+7;b=b*.54+23}

    }
    if(blend){
     const stone=m===6
     const ar=red*(stone?.71:.76)+15,ag=green*(stone?.71:.79)+21,ab=blue*(stone?.71:.8)+31
     r+=(ar*(L===2?.49:1)+(L===2?19:L===1?27:0)-r)*blend
     g+=(ag*(L===2?.47:L===1?.85:1)+(L===2?12:0)-g)*blend
     b+=(ab*(L===2?.62:L===1?.7:1)+(L?18:0)-b)*blend
    }
    if(E){
     const haze2=E.fog?1-(1-haze)*Math.exp(-D*E.fog):haze
     r+=((E.haze[0]*(1-cloud)+173*mist*cloud)-r)*haze2
     g+=((E.haze[1]*(1-cloud)+186*mist*cloud)-g)*haze2
     b+=((E.haze[2]*(1-cloud)+204*mist*cloud)-b)*haze2
     // Sample the visible street above the road, distorted by shallow puddles.
     if(E.wet&&kind===1&&dy<0&&D<175){
      const k=noise[(floor(px*7)&511)+((floor(pz*24)&511)<<9)]
      const j=2*horizon-y+H*.046+(k-.5)*H*.051
      if(j>0&&j<y){
       const s=pix[floor(j)*W+min(W-1,max(0,x+floor((k-.5)*.009*W)))]
       const wet=E.wet*(.29+.56*smooth(noise,px*.54,pz*.68))
       const v=wet*(.52+.52*E.lamp+.38*k)
       r=r*(1-wet)+(s&255)*v;g=g*(1-wet)+(s>>8&255)*v;b=b*(1-wet)+(s>>16&255)*v
      }
     }
    }else{
    r+=((L===1?251:L===2?142:193)-r)*haze
    g+=((L===1?152:L===2?93:223)-g)*haze
    b+=((L===1?143:L===2?160:240)-b)*haze
    }
    if(m===8&&mirror){
     const k=smooth(noise,px*2.5,pz*22.67)-.5
     const rr=smooth(noise,px*1.42,pz*9.5+k*1.3)-.5
     const tx=max(0,min(mirror.w-1,floor((x/W+k*.004)*mirror.w)))
     const ty=max(0,min(mirror.h-1,floor((1-y/H+rr*.017+k*.008)*mirror.h)))
     const sample=mirror.pix[ty*mirror.w+tx]
     const grazing=1-abs(dy)/sqrt(1+u*u+v*v)
     const a=.22+.55*grazing*grazing
     r+=((sample&255)*.88-r)*a;g+=((sample>>8&255)*.97-g)*a;b+=((sample>>16&255)-b)*a
    }
   }
   pix[i]=0xff000000|min(255,max(0,r))|min(255,max(0,g))<<8|min(255,max(0,b))<<16
  }
 }
}
