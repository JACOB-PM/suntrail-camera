import {modeNames,inks} from './urban.js?v=14'
export const menu='<div id="railMenu"><button id="railSwitch" aria-expanded="false" aria-controls="railOpts">轨道交通 ▾</button><div id="railOpts" hidden>'+['全部线路',...modeNames,'隐藏线路'].map((v,i)=>'<button data-track="'+(i-1)+'"><i style="background:'+(inks[i-1]||'#6b7c88')+'"></i>'+v+'</button>').join('')+'<small>虚线表示地下段</small></div></div>'
export function paintRail(ctx,rail,X,Y,zoom,w,h,filter){
 if(!rail||filter===5)return
 ctx.save()
 ctx.lineJoin='round';ctx.lineCap='round'
 const focus=filter>=0
 for(let k of [4,0,3,2,1]){
  if(focus&&k!==filter)continue
  for(let tube of [true,false]){
   ctx.beginPath()
   for(let {type,level,yard,p,l,r,b,t} of rail.lines){
    if(type!==k||tube!==(level<0)||yard&&zoom<.5||X(r)<0||X(l)>w||Y(b)<0||Y(t)>h)continue
    ctx.moveTo(X(p[0]),Y(p[1]))
    const step=zoom<.024&&p.length>42?14:zoom<.1&&p.length>30?6:2
    for(let j=2;j<p.length-2;j+=step)ctx.lineTo(X(p[j]),Y(p[j+1]))
    ctx.lineTo(X(p.at(-2)),Y(p.at(-1)))
   }
   const width=focus?3.1:zoom<.035?1.35:2.15
   ctx.setLineDash(tube?[5,4]:[])
   ctx.strokeStyle='white';ctx.lineWidth=width+1.6;ctx.globalAlpha=.68;ctx.stroke()
   ctx.globalAlpha=tube?.81:.95;ctx.strokeStyle=inks[k];ctx.lineWidth=width;ctx.stroke()
  }
 }
 ctx.setLineDash([]);ctx.globalAlpha=1
 ctx.font='600 12px system-ui';ctx.lineWidth=2;ctx.textAlign='center'
 const labels=[]
 for(let p of rail.poi){
  if(focus&&p.type!==filter)continue
  const u=X(p.x),v=Y(p.z)
  if(u<0||u>w||v<0||v>h)continue
  if(zoom<.031&&!focus)continue
  ctx.beginPath();ctx.arc(u,v,zoom<.04?2.4:4.1,0,Math.PI*2)
  ctx.fillStyle='white';ctx.fill();ctx.strokeStyle=inks[p.type];ctx.lineWidth=2;ctx.stroke()
  if(zoom<(focus?.026:.082)||labels.some(([x,y])=>Math.abs(x-u)<86&&Math.abs(y-v)<24))continue
  labels.push([u,v])
  ctx.strokeStyle='#fff';ctx.lineWidth=3.6;ctx.fillStyle=inks[p.type]
  ctx.strokeText(p.name,u,v-10,110);ctx.fillText(p.name,u,v-10,110)
 }
 if(zoom>.88&&(filter===-1||filter===0))for(const [x,z,ref] of rail.entries){
  let u=X(x),v=Y(z)
  if(u<0||v<0||u>w||v>h)continue
  ctx.fillStyle='#027765';ctx.fillRect(u-9,v-8,18,16);ctx.fillStyle='white';ctx.fillText(ref||'M',u,v+4,16)
 }
 ctx.restore()
}
