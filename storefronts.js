import {quad,face,tint} from './engine.js?v=23'
import {label,bar,pole} from './losangeles.js?v=23'
import {jsonBin,shenzhen,hongkong} from './earth.js?v=21'
const {abs,max,min,hypot,atan2,sin,cos,PI}=Math
const kinds=['咖啡甜品','餐饮','书店影音','服饰','杂货鲜花','生活服务','酒吧影院','商铺','日式餐饮']
const paint=[0x225f5a,0xa33927,0x254463,0x332d37,0x376039,0x226873,0x722538,0x383e4f,0x212d3d]
const honey=0xffca70,chalk=0xfff1cc,red=0xeb4b32,black=0x21242c,wood=0x8d5033
let task,glyphs
export async function signData(){
 if(shenzhen||hongkong)glyphs=await jsonBin('signs12')
}
export function getStores(){
 if(!task)task=jsonBin('fronts').catch(e=>{task=null;throw e})
 return task
}
export function storeSpot([name,cat,a,b,n,m,w,d]){
 const nx=n*.001,nz=m*.001,reach=d*.1
 return {name,en:kinds[cat],x:a*.25+nx*reach,z:b*.25+nz*reach,yaw:atan2(-nx,-nz),pitch:.062,focal:max(16,min(42,Math.round(reach*27/(w*.1+3)))),light:cat===8||cat===6?2:0,shop:true}
}
export function shopIndex(rows){
 const map=new Map()
 for(const item of rows){
  const id=item[8]*400000+item[9]
  if(!map.has(id))map.set(id,[])
  map.get(id).push(item)
 }
 return map
}
export function shopFront(item,H,dist){
 const [name,cat,a,b,n,m,w]=item
 const x=a*.25,z=b*.25,ux=-m*.001,uz=n*.001,theta=atan2(uz,ux)
 const y=H(x,z)+.12,W=w*.05,style=paint[cat],trim=cat===8?red:cat===2?honey:chalk
 const P=(s,h,t)=>[x+s*ux+t*uz,y+h,z+s*uz-t*ux]
 const panel=(u,v,l,h,d,color,mat=0)=>quad(P(u,l,d),P(v,l,d),P(v,h,d),P(u,h,d),color,mat)
 function slab(u,v,l,h,d,e,color,mat=0){
  panel(u,v,l,h,e,color,mat)
  quad(P(u,h,e),P(v,h,e),P(v,h,d),P(u,h,d),tint(color,1.12))
  quad(P(u,l,e),P(v,l,e),P(v,l,d),P(u,l,d),tint(color,.54))
  for(const s of [u,v])quad(P(s,l,d),P(s,h,d),P(s,h,e),P(s,l,e),tint(color,.69))
 }
 const text=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9 '&.-]/g,' ').replace(/ +/g,' ').trim().slice(0,31)
 const size=min(.49,(W*2-.66)/(.84*max(1,text.length)))
 panel(-W,W,-1,3.63,.17,style)
 slab(-W,W,2.65,3.63,.17,.51,style)
 panel(-W,W,3.54,3.59,.54,trim,4)
 const chinese=glyphs&&Array.from(name).filter(c=>glyphs[c]).slice(0,12)
 if(chinese?.length){
  const h=min(.66,(2*W-.3)/chinese.length)
  if(dist<60)chinese.forEach((c,k)=>{
   const left=h*(k-chinese.length/2),pixel=h/20
   glyphs[c].forEach((mask,i)=>{
    const top=3.11+h/2-i*pixel
    for(let j=0;j<20;){
     if(!(mask>>j&1)){j++;continue}
     const start=j++
     while(mask>>j&1)j++
     panel(left+start*pixel,left+j*pixel,top-pixel,top,.566,chalk,4)
    }
   })
  })
 }else label(text,...P(0,3.115-size*.5,.56),size,chalk,theta,4,.106,.563)
 const edge=W-.13
 panel(-edge,edge,.22,2.58,.2,0x1d303a)
 const door=W>3.7?-W*.29:0
 const vinyl=cat===2&&/music|record|vinyl|amoeba/i.test(name)
 const disc=(s,h,r,d,c,mat=0)=>{
  for(let j=0;j<18;j++){
   const u=j*PI/9,v=(j+1)*PI/9
   face(P(s,h,d),P(s+cos(u)*r,h+sin(u)*r,d),P(s+cos(v)*r,h+sin(v)*r,d),c,mat)
  }
 }
 if(dist>105){
  panel(-edge,edge,1.95,2.12,.22,0xffb572,4)
  panel(door-.6,door+.6,0,2.46,.26,0x324958);return
 }
 // Layered window displays sit behind the mullions, blades and door hardware.
 for(const [l,r] of [[-edge,door-.64],[door+.64,edge]]){
  const ww=r-l
  panel(l,r,.42,2.29,.23,cat===8?0x5c3020:0x69493b)
  panel(l,r,1.87,2.27,.25,0x34424a)
  if(vinyl&&dist<72){
   panel(l,r,.48,1.94,.26,0x223446)
   for(let j=0;j<2;j++){
    const count=max(1,Math.floor(ww/.66)),step=ww/count
    for(let k=0;k<count;k++){
     const v=l+(k+.5)*step,t=.89+j*.685
     const color=[0x2993a3,0xe36c51,0xedb845,0x7a959e,0xf5d8be][(j*7+k)%5]
     panel(v-.303,v+.303,t-.3,t+.3,.28,color)
     disc(v,t,.255,.304,0x1a1a22)
     disc(v,t,.098,.32,color,4)
     panel(v-.018,v+.018,t-.018,t+.018,.33,chalk)
    }
   }
  }else if(cat===0&&dist<75){
   panel(l,r,.44,1.89,.26,0x3d3833)
   for(let k=0;k<ww;k+=.18)panel(l+k,l+k+.084,.44,1.82,.27,0x745440)
   panel(l,r,.5,1.017,.29,0x654e3b)
   panel(l,r,.953,1.03,.303,0xffce80,4)
   for(let i=0;i<ww-.38;i+=.51){
    const s=l+i+.25
    panel(s-.13,s+.13,1.03,1.51,.31,i%3<1?0xedbd80:0xf5e4c0)
    panel(s-.145,s+.145,1.43,1.49,.316,0xac6239)
    panel(s-.08,s+.08,1.18,1.33,.317,style)
   }
   if(ww>2.15){
    const s=(r+l)/2
    panel(s-.83,s+.83,1.15,1.82,.322,0x1e3530)
    label('ESPRESSO',...P(s,1.57,.333),.145,chalk,theta,4)
    for(let n=0;n<3;n++){
     panel(s-.59,s+.21-n*.098,1.25+.094*n,1.275+.094*n,.336,chalk)
     panel(s+.41,s+.65,1.25+.094*n,1.275+.094*n,.336,honey)
    }
   }
  }else if(cat===8&&dist<68){
   panel(l,r,.55,1.85,.26,0x6c3021)
   panel(l,r,.58,1.05,.29,0x743b21)
   panel(l,r,1.01,1.09,.322,0xffb260,4)
   for(let i=l+.28;i<r-.2;i+=.61){
    quad(P(i-.12,1.09,.31),P(i+.12,1.09,.31),P(i+.23,1.26,.31),P(i-.23,1.26,.31),chalk,4)
    panel(i-.215,i+.215,1.22,1.24,.319,red,4)
    for(let n of [0,.04])quad(P(i+n,1.25,.31),P(i+n+.015,1.25,.31),P(i+n+.134,1.48,.31),P(i+n+.12,1.48,.31),honey,4)
   }
  }else for(let j=0;j<3;j++){
   const level=.59+.42*j
   const count=max(3,Math.floor(ww/(cat===2?.12:.244)))
   for(let k=0;k<count;k++){
    const u=l+ww*k/count,o=((k*73+j*97+a+405731)%13)
    const color=[0xbf5536,0xd99446,0xe9d7a4,0x499897,0x855b45,0x99aa72,0x814550,0xdab785][o%8]
    const h=cat===2?.19+o*.011:cat===4?.14:cat===8?.092+o*.008:.12+o*.01
    if(cat!==3&&dist<64)panel(u+.02,u+ww/count-.019,level,level+h,.265,color,o%4===0?4:0)
   }
   if(cat!==3)panel(l,r,level-.06,level,.285,0x241f22)
  }
  if(cat===3)for(let k=0;k<3;k++){
   let u=l+ww*(k+.5)/3
   panel(u-.136,u+.136,.82,1.68,.29,[0xc6714d,0xede1bf,0x639195][k])
   panel(u-.22,u+.22,1.42,1.66,.29,[0xc6714d,0xede1bf,0x639195][k])
  }
  panel(l,r,.12,.53,.32,cat===8?wood:style)
  for(let i=0;i<ww;i+=1.45){
   const u=l+i+min(1.42,ww-i)*.5
   panel(u-.016,u+.016,2.04,2.59,.31,black)
   quad(P(u-.18,1.98,.32),P(u+.18,1.98,.32),P(u+.048,2.14,.32),P(u-.048,2.14,.32),honey,4)
   panel(u-.08,u+.08,1.925,1.98,.316,chalk,4)
   if(i>0)panel(l+i-.024,l+i+.024,.48,2.61,.33,black)
  }
  if(dist<68){
   for(let u=l+.27;u<r-.51;u+=1.5)quad(P(u,.61,.315),P(u+.075,.61,.315),P(u+.56,1.83,.315),P(u+.48,1.83,.315),0x839399)
  }
 }
 slab(door-.62,door+.62,-.17,2.55,.18,.328,cat===8?wood:black)
 panel(door-.528,door+.528,.28,2.37,.35,0x384853)
 panel(door-.44,door+.44,1.33,1.69,.36,black)
 label('OPEN',...P(door,1.427,.383),.147,cat===8?red:0x74e4d5,theta,4)
 slab(door+.362,door+.415,.76,1.27,.35,.445,0xdaba86)
 for(let s of [-edge,edge,door-.615,door+.615])slab(s-.04,s+.04,.06,2.62,.18,.405,style)
 slab(-W,W,2.52,2.63,.2,.74,0x21292e)
 if(cat===8){
  for(let j=0;j<5;j++){
   let s=door-.77+j*.31
   panel(s,s+.295,1.95+(j%2)*.03,2.53,.68,0x263e59)
   panel(s+.048,s+.246,2.04,2.08,.695,chalk)
  }
  for(let side of [-1,1]){
   const s=side*(W-.4)
   bar(P(s,2.55,.58),P(s,1.49,.58),.034,black,4)
   bar(P(s,1.61,.58),P(s,2.22,.58),.194,red,10,.194,4)
   for(let i=0;i<6;i++)bar(P(s,1.63+i*.11,.58),P(s,1.644+i*.11,.58),.202,0x8a3227,8)
   for(let i=0;i<3;i++)panel(s-.043,s+.043,1.71+i*.147,1.793+i*.147,.79,0x421e20)
  }
  for(let u=door+.76;u<W-.24;u+=.19)panel(u,u+.043,.33,1.93,.37,wood)
 }else if([0,1,4,6].includes(cat)){
  let stripes=Math.ceil(W*4.4)|1
  for(let j=0;j<stripes;j++){
   const u=W*(2*j/stripes-1),v=W*(2*(j+1)/stripes-1),col=j%2?chalk:style
   quad(P(u,2.71,.47),P(v,2.71,.47),P(v,2.34,1.32),P(u,2.34,1.32),col)
   panel(u,v,2.16,2.34,1.32,tint(col,.91))
  }
 }
 if(dist>48)return
 // Projecting shop signs and a pavement easel.
 const s=W-.29
 bar(P(s,3.25,.5),P(s,3.25,1.53),.034,black,4)
 for(let side of [-1,1]){
  const pt=(u,v)=>P(s+.033*side,v,1.1+side*u)
  quad(pt(-.39,2.4),pt(.39,2.4),pt(.39,3.22),pt(-.39,3.22),style)
  label(text[0]||'S',...pt(0,2.59),.41,trim,theta-side*PI/2,4)
 }
 const e=-W+.67
 slab(e-.3,e+.3,-.12,1.04,.89,1.05,wood)
 panel(e-.257,e+.257,.16,.98,1.07,0x1d3536)
 label([0,1,6,8].includes(cat)?'MENU':'OPEN',...P(e,.784,1.093),.101,chalk,theta,0)
 for(let i=0;i<5;i++)panel(e-.185,e+.174-(i%3)*.057,.32+.08*i,.336+.08*i,1.091,0xd6bf91)
 if(cat===0&&W>3.3||cat===8&&W>4.5){
  const center=W*.49
  const stand=(u,d,r,h,c,base=-.12)=>pole(...P(u,base,d),r,h-base,c,10)
  stand(center,1.29,.057,.72,black)
  stand(center,1.29,.457,.79,wood,.72)
  stand(center,1.29,.075,.93,chalk,.79)
  stand(center,1.29,.058,.936,wood,.93)
  for(let j of [-1,1]){
   const u=center+j*.78
   stand(u,1.34,.26,.49,style,.41)
   for(let v of [-1,1]){
    stand(u+v*.164,1.27,.037,.443,black)
    stand(u+v*.164,1.51,.029,.84,black)
   }
   slab(u-.217,u+.217,.69,.884,1.49,1.56,style)
  }
 }
 const pot=P(W-.53,-.19,1.06)
 pole(...pot,.2,.71,0xaa543a,8,.28)
 for(let i=0;i<11;i++){
  const t=i*2.4
  let tip=P(W-.53+.4*sin(t),.93+.36*sin(t*.43),1.06+.39*cos(t))
  face(P(W-.63,.5,1),P(W-.416,.53,1.12),tip,i%2?0x3f7752:0x789b45)
 }
}

// A straight baseline is supplied in world space, pointing to the viewer's right.
export function inscription(name,x,y,z,angle,height,color,mat=4){
 const chars=Array.from(name).filter(c=>glyphs?.[c]).slice(0,10)
 const co=cos(angle),si=sin(angle),pixel=height/20
 const P=(u,v)=>[x+u*co,y+v,z+u*si]
 chars.forEach((c,k)=>{
  const left=height*1.1*(k-chars.length/2)
  glyphs[c].forEach((bits,i)=>{
   const top=(10-i)*pixel
   for(let j=0;j<20;){
    if(!(bits>>j&1)){j++;continue}
    let a=left+j*pixel
    while(bits>>j&1)j++
    const b=left+j*pixel
    quad(P(a,top),P(b,top),P(b,top-pixel),P(a,top-pixel),color,mat)
   }
  })
 })
}
