import {rainfall,reference} from './climate.js?v=23'
import {airliner,jet} from './airliner.js?v=23'
import {defocus,lensScale,radius} from './optics.js?v=14'
import {clamp,render,project,pick,pickMany,view,releaseBackdrop,enableGPU,disableGPU} from './engine.js?v=23'
import {previewSize} from './camera.js?v=14'
const {sin,cos,abs,min,max,round,sqrt,log2,PI}=Math
const scene=document.querySelector('#scene'),birds=document.querySelector('#birds')
const ctx=scene.getContext('2d',{alpha:false}),bc=birds.getContext('2d')
let seed=32,mem,temp,live=false
const display=document.createElement('canvas')
display.id='live'
export function initPreview(onLoss){
 live=enableGPU(display)
 if(!live)return
 scene.after(display)
 display.addEventListener('webglcontextlost',e=>{
  e.preventDefault();disableGPU();live=false;mem=null;display.remove();scene.hidden=false;onLoss()
 })
}
export function exposure(c){return log2(c.iso/100*reference(c)/(c.a*c.a*c.t))}
export function focusAt(x,y){
 let d=pick(x,y)
 if(jet&&Math.hypot(x-jet.x,y-jet.y)<.1)d=jet.dist
 for(let b of visible)if(Math.hypot(x-b.x,y-b.y)<.044)d=b.dist
 return d
}
export function capture(accumulated){
 let c=document.createElement('canvas');c.width=scene.width;c.height=scene.height
 let g=c.getContext('2d');g.drawImage(accumulated||(live?display:scene),0,0);g.drawImage(birds,0,0,c.width,c.height)
 return c.toDataURL('image/jpeg',.93)
}
function processImage(c,fast){
 let {W,H,F,pix,depth,sw,cw,cp,sp}=view(),ev=exposure(c),v=clamp(2**(.49*ev),.05,7),n=c.iso>100?sqrt(c.iso/100-1)*5:0
 let img=temp,P=img.data,L=c.city?0:c.light,inv=1/F
 if(!L&&n===0&&abs(ev)<.07){P.set(new Uint8ClampedArray(pix.buffer));defocus(img,c,view(),fast);return img}
 for(let y=0,i=0,j=0;y<H;y++){
  let vv=(H*.5-y)*inv,dy=sp+cp*vv,cz=cp-sp*vv
  for(let x=0;x<W;x++,i++,j+=4){
   let col=pix[i],r=col&255,g=col>>8&255,b=col>>16&255
   if(L){
    let ux=(x-W*.5)*inv,az=cz*cw-ux*sw,ax=cz*sw+ux*cw
    let sun=az>0?1/(1+12*((ax+.142*az)**2+(dy-.104*az)**2)):0
    let horizon=clamp(1-abs(dy)*2.68),sky=depth[i]===0
    let brightness=(r*.44+g*.4+b*.16)/255,sh=brightness*brightness
    let flare=sky?sun*sun*90:sun*sun*27
    if(L===1){
     if(sky){
      r=r*.92+horizon*157+flare*1.2;g=g*.62+brightness*16+flare*.94;b=b*.68+7-sh*70+flare*.66
      if(az>0&&(ax+.142*az)**2+(dy-.104*az)**2<.00053*az*az){r=582;g=488;b=240}
     }else{
      let purple=(1-brightness)*27
      r=r*.92+g*.19+purple+flare;g=g*.69+sh*29+flare*.8;b=b*.64+purple+flare*.49
      if(dy<0&&az>0&&abs(1/depth[i]+c.y/dy)<.5){
       let l=190*clamp(1-abs(ax+.142*az)*5)*(brightness+.31)
       r+=l;g+=l*.42;b+=l*.1
      }
     }
    }else{
     r=r*.31+sh*47;g=g*.56+sh*13;b=b*.71+22
     if(sky){r+=horizon*68;g+=horizon*36;b+=horizon*11}
     if((col&0xffffff)===0x89dfff){r=255;g=209;b=96}
    }
   }
   seed=(Math.imul(seed,1664525)+1013904223)|0
   let grain=n*(seed/4294967296)
   P[j]=r*v+grain;P[j+1]=g*v+grain;P[j+2]=b*v+grain;P[j+3]=255
  }
 }
 defocus(img,c,view(),fast)
 return img
}
export function gpuPreview(){return live}
export function draw(c,quality=1,moving=false,actors=null,integrating=false){
 const w=innerWidth,h=innerHeight
 // Same sensor resolution, geometry and textures while panning and stationary.
 const [width,height]=previewSize(w,h,quality===1,quality===2)
 if(scene.width!==width||scene.height!==height){
  scene.width=width;scene.height=height;temp=null
 }
 const key=[c.city,c.oceanSun,c.light,width,height,c.x,c.y,c.z,c.yaw,c.pitch,c.focal,c.env?.key].join()
 if(integrating||live||actors||key!==mem){live=render(width,height,c,exposure(c),actors,!moving&&(integrating||quality!==2),integrating);mem=actors||integrating?null:key}
 scene.hidden=live
 display.hidden=!live
 if(!live){
  temp??=ctx.createImageData(width,height)
  ctx.putImageData(processImage(c,moving),0,0)
 }
 if(birds.width!==width||birds.height!==height){birds.width=width;birds.height=height}
}
// Average actual subject poses over the shutter interval. Reuse a single
// accumulation canvas and one streamed mesh regardless of exposure length.
// Software path integrates the sensor first. Apply gain, grain and the
// lens once, using the middle sample for focus depth. Up to 16 samples
// fit in two 16-bit lanes for red/blue and one lane for green.
function exposeSensor(c,sequence){
 const [w,h]=previewSize(innerWidth,innerHeight,false,true)
 const n=sequence.length,mid=n>>1,rb=new Uint32Array(w*h),green=new Uint16Array(w*h)
 mem=null
 if(scene.width!==w||scene.height!==h){scene.width=w;scene.height=h;temp=null}
 if(birds.width!==w||birds.height!==h){birds.width=w;birds.height=h}
 try{
  for(let i=0;i<n;i++){
   render(w,h,c,0,sequence.frame((mid+i+1)%n),true,true)
   const pixels=view().pix
   for(let j=0;j<pixels.length;j++){
    const v=pixels[j]
    rb[j]+=v&0xff00ff;green[j]+=(v>>>8)&255
   }
  }
  const pixels=view().pix
  for(let j=0;j<pixels.length;j++){
   const v=rb[j]
   pixels[j]=0xff000000|Math.round((v&65535)/n)|Math.round(green[j]/n)<<8|Math.round((v>>>16)/n)<<16
  }
 }finally{releaseBackdrop()}
 temp??=ctx.createImageData(w,h)
 ctx.putImageData(processImage(c,false),0,0)
 return scene
}
export function longExposure(c,sequence){
 if(!live)return exposeSensor(c,sequence)
 const output=document.createElement('canvas')
 let g
 for(let i=0;i<sequence.length;i++){
  draw(c,2,false,sequence.frame(i),true)
  if(!i){output.width=scene.width;output.height=scene.height;g=output.getContext('2d',{alpha:false})}
  g.globalAlpha=1/(i+1)
  g.drawImage(live?display:scene,0,0)
 }
 return output
}
export function weatherLayer(c,t,still=false,hold=false){
 bc.clearRect(0,0,birds.width,birds.height)
 rainfall(bc,birds.width,birds.height,c,t,still,hold)
}
export let visible=[]
const flock=[[0,14,23,1.8],[4.4,14.9,26,1.33],[-3.6,15.7,29,1.58],[7.6,14.1,31,1.1],[-9.2,15.4,33,1.16],[11.6,13.2,37,1.26]]
function gull(x,y,s,a,angle,light,dir,alpha){
 bc.save();bc.translate(x,y);bc.rotate(angle);bc.scale(dir*s,s);bc.globalAlpha=alpha
 let g=bc.createLinearGradient(0,-.46,0,.21)
 g.addColorStop(0,light===2?'#8996ac':'#fffef3');g.addColorStop(.68,light===2?'#42526c':'#dce9e9');g.addColorStop(1,'#566373')
 for(let side of [-1,1]){
  bc.save();bc.scale(side,1)
  bc.beginPath();bc.moveTo(-.04,.03);bc.quadraticCurveTo(.26,-.29+a*.23,.52,-.32+a*.31)
  bc.quadraticCurveTo(.76,-.34+a*.46,1,-.2+a*.68)
  bc.quadraticCurveTo(.51,-.37+a*.45,.07,.12);bc.lineTo(-.04,.03)
  bc.fillStyle=g;bc.fill();bc.strokeStyle=light===2?'#273143':'#405467';bc.lineWidth=.023;bc.stroke()
  bc.beginPath();bc.moveTo(.72,-.286+a*.475);bc.lineTo(1.04,-.18+a*.68);bc.lineTo(.79,-.20+a*.53);bc.fillStyle='#394955';bc.fill();bc.restore()
 }
 bc.beginPath();bc.ellipse(.027,.038,.164,.078,-.31,0,PI*2);bc.fillStyle=g;bc.fill()
 bc.beginPath();bc.moveTo(.135,-.02);bc.lineTo(.259,.024);bc.lineTo(.148,.038);bc.fillStyle='#e7981a';bc.fill()
 bc.restore()
}
export function fly(c,clock,practice,still=false){
 let {W,H,F}=view(),bw=birds.width,bh=birds.height
 visible=[];bc.clearRect(0,0,bw,bh);bc.save();bc.scale(bw/W,bh/H)
 if(c.metro){bc.restore();return}
 airliner(bc,c,clock)
 let lightFilter=abs(exposure(c))>.1?'brightness('+clamp(2**(.45*exposure(c)),.12,5)+')':''
 const lens=lensScale(c,F),limit=Math.max(W,H)*.046
 let blurred=0,drawn=0
 let offset=practice?5.7*sin(clock*.89)-1.4:15*sin(clock*.32-.35)-4
 const onscreen=[]
 for(let [dx,y,z,size] of flock){
  if(c.city){
   if(c.x>68&&c.z<1)continue
   if(c.z < -65){z-=169;y-=6;dx+=Math.round(c.x/30)*30}
   else{z+=83;y+=11}
  }
  let x=dx+offset,alt=y+.58*sin(clock*1.31+z),[u,v,d]=project(x,alt,z)
  if(d<.1||u<-240||u>W+240||v<-200||v>H+200)continue
  onscreen.push({dx,z,size,u,v,d})
 }
 const distances=pickMany(onscreen.map(b=>[b.u/W,b.v/H]))
 for(let index=0;index<onscreen.length;index++){
  const {dx,z,size,u,v,d}=onscreen[index]
  if(distances[index]<d-.3)continue
  let s=F*size*.5/d,phase=clock*3.2+z*2,vel=F*(practice?5.1*cos(clock*.89):4.8*cos(clock*.32-.35))/d
  let trail=abs(vel)/c.t,steps=min(26,max(1,Math.ceil(trail*.65)))
  if(u>s*.6&&u<W-s*.6&&v>s*.36&&v<H-s*.36&&s>W*.009)visible.push({x:u/W,y:v/H,dist:d})
  const softness=Math.max(0,radius(lens,1/c.focus,1/d,limit)-.5)*bw/W*.48
  blurred+=softness;drawn++
  if('filter' in bc)bc.filter=(lightFilter+(softness>.45?' blur('+softness.toFixed(2)+'px)':'')).trim()||'none'
  let alpha=steps===1?1:min(1,1.8/steps)
  for(let i=steps-1;i>=0;i--){
   let dt=steps===1?0:(i/steps-.5)/c.t
   const copies=still&&!('filter' in bc)&&softness>.45?48:1
   for(let j=0;j<copies;j++){
    const spread=copies===1?0:Math.sqrt((j+.5)/copies)*softness*2*W/bw
    gull(u+vel*dt+spread*cos(j*2.4),v+spread*sin(j*2.4),s,sin(phase+3.2*dt),.21*sin(clock*1.05+dx),c.light,vel>0?1:-1,alpha/copies)
   }
  }
 }
 bc.restore()
 if(!still&&!('filter' in bc)){
  const avg=drawn?blurred*innerWidth/(bw*drawn):0
  birds.style.filter=lightFilter+(avg>.45?' blur('+avg.toFixed(2)+'px)':'')
 }
}
