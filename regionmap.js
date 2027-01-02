import {orangeRows,freeway} from './eastside.js?v=26'
import {railData,replaced,modeNames,approach} from './urban.js?v=26'
import {menu,paintRail} from './raildraw.js?v=26'
let railFilter=-1
import {getStores,storeSpot} from './storefronts.js?v=26'
import {region,cityName,shenzhen,hongkong,decode,binary,cellsAround,projectLL,inBounds,distanceText,coordText,widthOf,jsonBin,MX,MZ,east} from './earth.js?v=26'
import {streetNames,neighbourhood,streetIndex} from './range.js?v=26'
import {spots} from './spots.js?v=26'
import {icon} from './icons.js?v=23'
import {template} from './fieldmap.js?v=23'
const {max,min,abs,hypot,PI}=Math
const $=id=>document.getElementById(id)
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const clamp=(v,l,h)=>max(l,min(v,h))
let relief=false,refs
export const credit=hongkong?'<a class="geoCredit" target="_blank" rel="noopener" href="./sources.html#hk">香港 · 游戏化街区与地图来源</a>':'<a class="geoCredit" target="_blank" rel="noopener" href="./sources.html">© OpenStreetMap contributors · 地图来源</a>'
export const metroTemplate=()=>template().replaceAll('搜索洛杉矶机位',hongkong?'地标、街区、坐标':shenzhen?'车站、楼宇、店名、坐标':'店名、街道、地标、坐标').replaceAll('洛杉矶',cityName).replace('</section>',(shenzhen?menu:'')+credit+'</section>')
let marker=null
export function clearMark(){marker=null}
export function nearestPlace(x,z){
 let near=spots[0],d=Infinity
 for(let p of spots){
  if(p.room)continue
  const t=hypot(x-p.x,z-p.z)
  if(t<d){d=t;near=p}
 }
 return {near,d}
}
function path(ctx,a,X,Y){
 const p=a.p
 ctx.beginPath();ctx.moveTo(X(p[0]),Y(p[1]))
 for(let i=2;i<p.length;i+=2)ctx.lineTo(X(p[i]),Y(p[i+1]))
}
function paint(ctx,rows,X,Y,zoom,w,h,mini=false){
 const visible=[],names=[]
 for(const a of rows){
  if(X(a.r)<0||X(a.l)>w||Y(a.d)<0||Y(a.t)>h)continue
  if(shenzhen&&!mini&&(a.k===9||a.k===16&&replaced(a.p)))continue
  if(a.k>=16){
   path(ctx,a,X,Y);ctx.fillStyle=(mini?['#3b5060','#1f567c','#685d45','#304e46','#283644','#795c3c']:['#c8c6bf','#79b5d9','#efdeb8','#a1d29a','#c1c5c5','#c4a881'])[a.k-16]||'#decbb8'
   ctx.fill()
  }else visible.push(a)
 }
 ctx.lineCap='round';ctx.lineJoin='round'
 for(const a of visible){
  if(a.k===7&&zoom<.35)continue
  const W=widthOf(a.k,a.b)
  path(ctx,a,X,Y);ctx.lineWidth=max(1,zoom*W)
  ctx.strokeStyle=a.k===13?'#559cc6':mini?(a.k<4?'#b2becb':'#738899'):a.k<3?'#ffca67':a.k===9?'#8895a0':'#fff'
  ctx.stroke()
  if(!mini&&a.k<=5&&a.m&&streetNames[a.m]&&zoom>.45){
   let p=a.p,u=X(p[0]),v=Y(p[1]),dx=X(p[p.length-2])-u,dy=Y(p[p.length-1])-v
   u+=dx/2;v+=dy/2
   if(hypot(dx,dy)>89&&u>60&&v>53&&v<h-45&&u<w-62&&!names.some(n=>abs(n[0]-u)<114&&abs(n[1]-v)<54))names.push([u,v,Math.atan(dy/(dx||.001)),streetNames[a.m]])
  }
 }
 ctx.font='500 12px system-ui';ctx.textAlign='center'
 for(let [x,z,angle,str] of names){
  ctx.save();ctx.translate(x,z);ctx.rotate(angle);ctx.lineWidth=3;ctx.strokeStyle='white';ctx.strokeText(str,0,4,130)
  ctx.fillStyle='#556475';ctx.fillText(str,0,4,130);ctx.restore()
 }
}
function dot(ctx,u,v,yaw){
 ctx.save();ctx.translate(u,v);ctx.rotate(yaw)
 ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(8,9);ctx.lineTo(0,5);ctx.lineTo(-8,9);ctx.closePath()
 ctx.lineWidth=2.2;ctx.strokeStyle='white';ctx.fillStyle='#087bfa';ctx.stroke();ctx.fill();ctx.restore()
}
export function drawMini(c){
 const area=neighbourhood()
 if(!area)return
 const el=$('minimap'),ctx=el.getContext('2d')
 const zoom=c.flying?.32:.68
 const X=x=>90+(x-c.x)*zoom,Y=z=>64+(c.z-z)*zoom
 ctx.setTransform(2,0,0,2,0,0)
 ctx.fillStyle='#182734';ctx.fillRect(0,0,180,128)
 paint(ctx,area.local,X,Y,zoom,180,128,true)
 if(marker){
  const dist=hypot(marker.x-c.x,marker.z-c.z)
  let a=X(marker.x)-90,b=Y(marker.z)-64,f=max(1,abs(a)/76,abs(b)/52)
  ctx.strokeStyle='#ffce37';ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(90,64);ctx.lineTo(90+a/f,64+b/f);ctx.stroke()
  ctx.fillStyle='#ffce37';ctx.beginPath();ctx.arc(90+a/f,64+b/f,5.6,0,PI*2);ctx.fill()
  $('markDist').textContent=dist<9?'已到达':distanceText(dist)
 }
 $('markDist').hidden=!marker
 dot(ctx,90,64,c.yaw)
}
export function mountRegion(c,travel,picker,close){
 const canvas=$('plan'),ctx=canvas.getContext('2d'),pins=$('pins'),card=$('mapCard'),search=$('findPlace'),list=$('suggest')
 const img=new Image(),shade=new Image()
 let w,h,zoom,fit,x=0,z=0,selected,dead=false,nearby=[],request='',drag=null,touches=new Map(),timer
 const X=u=>w/2+(u-x)*zoom,Y=v=>h/2-(v-z)*zoom
 const world=(u,v)=>({x:x+(u-w/2)/zoom,z:z-(v-h/2)/zoom})
 let ready=false,shops=[],rail
 if(shenzhen){
  const toggle=$('railSwitch'),opts=$('railOpts')
  function showMenu(on){
   opts.hidden=!on;toggle.setAttribute('aria-expanded',String(on))
   toggle.textContent=(railFilter===5?'轨道已关':modeNames[railFilter]||'轨道交通')+(on?' ▴':' ▾')
   for(let b of opts.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.track===railFilter))
  }
  showMenu(false)
  toggle.onclick=()=>{hideList();showMenu(opts.hidden)}
  opts.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   railFilter=+b.dataset.track;showMenu(false)
   if(rail&&[1,2,3].includes(railFilter)){
    const a=rail.poi.filter(p=>p.type===railFilter&&Math.abs(p.z)<18500)
    const xs=a.map(p=>p.x),zs=a.map(p=>p.z)
    if(a.length){
     x=(min(...xs)+max(...xs))/2;z=(min(...zs)+max(...zs))/2
     zoom=max(fit,min((w-109)/(max(...xs)-min(...xs)+700),(h-174)/(max(...zs)-min(...zs)+750)))
    }
   }
   draw()
  }
  canvas.addEventListener('pointerdown',()=>showMenu(false))
  railData().then(d=>{if(!dead){rail=d;draw();if(!list.hidden)suggest()}}).catch(()=>{toggle.textContent='轨道加载失败'})
 }
 getStores().then(rows=>{
  if(dead)return
  shops=rows.map(storeSpot)
  if(!list.hidden)suggest()
  draw()
 }).catch(()=>{})
 Promise.all([streetIndex(),refs?Promise.resolve(refs):jsonBin('search')]).then(([,r])=>{refs=r;ready=true;if(!dead&&!list.hidden)suggest()}).catch(()=>{})
 const btns=spots.map(p=>{
  const b=document.createElement('button')
  b.className='mapPin territoryPin';b.title=p.name;b.setAttribute('aria-label',p.name)
  b.innerHTML='<i>'+icon('camera')+'</i><b>'+p.name+'</b>'
  b.onclick=()=>select(p,true);pins.appendChild(b);return b
 })
 function reset(){
  x=(east-MX)/2;z=0;zoom=fit;selected=null;hideList()
  card.className='hintCard';card.innerHTML='<span class="tipLabel">'+icon('pin')+'点地图选位置，放大可查看街道</span>'
  draw()
 }
 function resize(){
  let r=canvas.getBoundingClientRect()
  if(!r.width||!r.height||dead)return
  const first=!w
  w=r.width;h=r.height;fit=max(.002,min((w-31)/(east+MX),(h-105)/(MZ*2)))
  let ratio=min(2.5,window.devicePixelRatio||1)
  canvas.width=w*ratio;canvas.height=h*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0)
  if(first){
   reset()
   // Frame the central basin, reserving the full rectangular extent for 全图.
   zoom=max(fit,min(w/39500,h/47300))
   if(hongkong){zoom=max(fit,min(w/16500,h/12900));x=c.x;z=c.z}
   else if(shenzhen){zoom=max(fit,min(w/61500,h/42200));x=c.x*.72;z=c.z*.7}
   else {x=clamp(c.x*.32,-8600,8600);z=clamp(c.z*.47,-12900,14400)}
   if(abs(c.x-x)*zoom>w*.42)x=c.x
   if(abs(c.z-z)*zoom>h*.38)z=c.z
   draw()
  }else{zoom=max(fit,zoom);draw()}
 }
 let eastRows=[],eastKey=''
 function detail(){
  if(zoom<.133){request='';nearby=[];clearTimeout(timer);return}
  let ids=cellsAround(x,z,min(2290,max(w,h)/zoom*.55+230)),key=ids.join()
  if(key===request)return
  request=key;nearby=[];clearTimeout(timer)
  timer=setTimeout(async()=>{
   try{
    const index=await (await fetch('./'+region+'/index.json')).json()
    const data=await Promise.all(ids.filter(i=>index.cells.includes(i)).map(async id=>decode(await binary(id),id)))
    if(dead||request!==key)return
    nearby=data.flat();draw()
   }catch{request=''}
  },155)
 }
 function draw(){
  if(!w||dead)return
  x=clamp(x,-MX,east);z=clamp(z,-MZ,MZ)
  ctx.fillStyle=relief?'#344f55':'#d6e1e3';ctx.fillRect(0,0,w,h)
  const picture=relief?shade:img
  if(picture.naturalWidth){
   const l=max(0,X(-MX)),top=max(0,Y(MZ)),r=min(w,X(MX)),bot=min(h,Y(-MZ))
   if(r>l&&bot>top)ctx.drawImage(picture,(l-X(-MX))/zoom/32,(top-Y(MZ))/zoom/32,(r-l)/zoom/32,(bot-top)/zoom/32,l,top,r-l,bot-top)
  }
  if(east>MX&&X(MX)<w){
   ctx.fillStyle=relief?'#809372':'#ede8d8'
   ctx.fillRect(X(MX),Y(MZ),(east-MX)*zoom,2*MZ*zoom)
   const key=[Math.floor(x/512),Math.floor(z/512),Math.ceil(max(w,h)/zoom/1024)].join()
   if(key!==eastKey){
    eastKey=key
    eastRows=orangeRows(x,z,min(5200,max(w,h)/zoom*.55+700),zoom<.14)
   }
   paint(ctx,eastRows,X,Y,zoom,w,h)
   ctx.fillStyle=relief?'#66975f':'#b1d692'
   ctx.fillRect(X(42018),Y(-23758),1064*zoom,1404*zoom)
   ctx.fillStyle='#66b1cf';ctx.beginPath();ctx.ellipse(X(42510),Y(-24885),115*zoom,76*zoom,0,0,2*PI);ctx.fill()
   ctx.strokeStyle='#b97745';ctx.lineWidth=max(1,2*zoom);ctx.beginPath()
   ctx.ellipse(X(42630),Y(-24100),310*zoom,315*zoom,0,0,2*PI);ctx.stroke()
   ctx.strokeStyle='#edaa56';ctx.lineWidth=max(2,11*zoom);ctx.beginPath()
   for(const [u,v] of freeway)ctx.lineTo(X(u),Y(v))
   ctx.stroke()
  }
  detail()
  if(nearby.length&&zoom>.13){
   if(!relief){ctx.fillStyle='#ecece59a';ctx.fillRect(X(-MX),Y(MZ),MX*zoom*2,MZ*zoom*2)}
   ctx.globalAlpha=relief?.46:1
   paint(ctx,nearby,X,Y,zoom,w,h);ctx.globalAlpha=1
  }
  if(shenzhen)paintRail(ctx,rail,X,Y,zoom,w,h,railFilter)
  if(zoom>=1.43){
   let labels=[]
   ctx.font='bold 11px system-ui';ctx.textAlign='center'
   for(let p of shops){
    const u=X(p.x),v=Y(p.z)
    if(u<22||u>w-22||v<48||v>h-40||labels.some(([a,b])=>abs(a-u)<118&&abs(b-v)<27))continue
    labels.push([u,v])
    ctx.fillStyle='#b55724';ctx.fillRect(u-2,v-2,5,5)
    ctx.lineWidth=3;ctx.strokeStyle='#fff8ee'
    ctx.strokeText(p.name,u,v-6,108);ctx.fillText(p.name,u,v-6,108)
   }
  }
  if(marker){
   ctx.strokeStyle='#a25912';ctx.lineWidth=4.7;ctx.beginPath();ctx.moveTo(X(c.x),Y(c.z));ctx.lineTo(X(marker.x),Y(marker.z));ctx.stroke();ctx.lineWidth=2.8;ctx.strokeStyle='#fcd239';ctx.stroke()
  }
  const current=selected||marker
  if(current){
   const u=X(current.x),v=Y(current.z)
   ctx.beginPath();ctx.arc(u,v,10,0,2*PI);ctx.strokeStyle='white';ctx.lineWidth=5;ctx.stroke()
   ctx.strokeStyle='#175fc7';ctx.lineWidth=3;ctx.stroke()
  }
  dot(ctx,X(c.x),Y(c.z),c.yaw)
  let boxes=[]
  for(let p of spots){
   const b=btns[p.id],u=X(p.x),v=Y(p.z),W=p.name.length*12+37
   const clash=boxes.some(([a,d,l,r])=>abs(d-v)<36&&l-14<u&&u<r+14)
   b.hidden=shenzhen&&railFilter>=0&&railFilter<5&&p!==selected||u<10||u>w-10||v<36||v>h-14||clash&&p!==selected
   if(b.hidden)continue
   let side=u>w-W-12?-1:1
   b.classList.toggle('chosenPin',selected===p)
   b.classList.toggle('onLeft',side<0)
   b.style.left=u+'px';b.style.top=v-16+'px'
   b.lastChild.hidden=boxes.some(([a,d,l,r])=>abs(d-v)<32&&l<max(u,u+side*W)+10&&r>min(u,u+side*W)-10)
   boxes.push([u,v,b.lastChild.hidden?u-16:min(u-14,u+side*W),b.lastChild.hidden?u+16:max(u+14,u+side*W)])
  }
  const unit=[20000,10000,5000,2000,1000,500,200,100,50,20,10,5].find(q=>q*zoom<86)||5
  $('scaleBar').style.width=unit*zoom+'px';$('scaleBar').textContent=unit>=1000?unit/1000+' km':unit+' m'
  let title=relief?'街道':'地形'
  $('layer').querySelector('span').textContent=title;$('layer').setAttribute('aria-label',title)
 }
 function hideList(){list.hidden=true;search.blur();search.value=''}
 function select(p,focus){
  hideList();selected=p
  if(shenzhen){$('railOpts').hidden=true;$('railSwitch').setAttribute('aria-expanded','false');$('railSwitch').textContent=(railFilter===5?'轨道已关':modeNames[railFilter]||'轨道交通')+' ▾'}
  if(p.rail&&railFilter!==-1&&railFilter!==p.type){railFilter=p.type;$('railSwitch').textContent=modeNames[railFilter]+' ▾'}
  if(focus||Y(p.z)>h-135||Y(p.z)<72){zoom=max(p.shop?2.15:.57,zoom);x=p.x;z=p.z-19/zoom}
  card.className='poiCard realCard'
  card.innerHTML='<div><strong>'+esc(p.name||'自选机位')+'</strong><small>'+coordText(p.x,p.z)+' · '+distanceText(hypot(c.x-p.x,c.z-p.z))+'</small></div><button id="markGo">'+(marker===p?'取消标记':'标记')+'</button><button id="groundGo">地面</button><button id="mapGo">航拍</button><button id="clearPin" aria-label="取消选点">'+icon('close')+'</button>'
  $('mapGo').onclick=()=>travel(approach(p,true,rail),true)
  $('groundGo').onclick=()=>travel(approach(p,false,rail),false)
  $('markGo').onclick=()=>{marker=marker===p?null:p;drawMini(c);close()}
  $('clearPin').onclick=()=>{selected=null;card.innerHTML='';draw()}
  draw()
 }
 function scale(f,u=w/2,v=h/2){
  let r=world(u,v);zoom=clamp(zoom*f,fit,6);x=r.x-(u-w/2)/zoom;z=r.z+(v-h/2)/zoom;draw()
 }
 function suggest(){
  const q=search.value.trim().toLowerCase(),items=spots.filter(p=>(p.name+' '+p.en+' '+p.alias+(p.mall?' 商圈 商场 mall':'')).toLowerCase().includes(q))
  let pair=q.split(/[,，\s]+/).map(Number)
  if(pair.length===2&&pair.every(Number.isFinite)){
   const o=projectLL(...pair)
   if((region!=='metro'?pair[0]>22&&pair[0]<23&&pair[1]>113&&pair[1]<115:pair[0]>33&&pair[0]<35&&pair[1]<-117&&pair[1]>-119)&&inBounds(o.x,o.z))items.unshift({...o,name:'坐标机位',en:coordText(o.x,o.z)})
  }
  if(rail&&q.length>0){
   for(const pool of [rail.poi,rail.address,...(q.includes("口")||/[a-z0-9]/i.test(q)?[rail.gates]:[])]){
    const hits=pool.filter(p=>(p.name+' '+p.en+' '+(modeNames[p.type]||'')+' '+(p.gate?p.name.replace('站',''):'')).toLowerCase().includes(q))
    const score=p=>(p.name===q||p.name===q+'站'?-1e6:p.name.startsWith(q)?-1e5:0)+hypot(p.x-c.x,p.z-c.z)
    hits.sort((p,r)=>score(p)-score(r))
    for(const p of hits.slice(0,pool===rail.poi?18:8))items.push(p)
   }
  }
  if(q.length>1){
   const matches=shops.filter(p=>p.name.toLowerCase().includes(q)||p.en.includes(q))
   matches.sort((p,r)=>hypot(p.x-c.x,p.z-c.z)-hypot(r.x-c.x,r.z-c.z))
   for(const p of matches.slice(0,14))items.push({...p,en:p.en+' · '+distanceText(hypot(p.x-c.x,p.z-c.z))})
  }
  if(ready&&q.length>1){
   for(const [i,x,z] of refs){
    if(items.length>=38)break
    if(streetNames[i].toLowerCase().includes(q))items.push({x,z,name:streetNames[i],en:'街道',road:true})
   }
  }
  list.innerHTML=items.map(o=>'<button>'+icon('pin')+'<b>'+esc(o.name)+'</b><small>'+esc(o.en)+'</small></button>').join('')||'<p>未找到机位，请检查拼写或坐标范围</p>'
  list.hidden=false
  ;[...list.querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>select(items[i],true))
 }
 search.oninput=search.onfocus=suggest
 search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();list.querySelector('button')?.click()}if(e.key==='Escape'){e.preventDefault();hideList()}}
 const pos=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 const gap=()=>{const [a,b]=touches.values();return max(2,hypot(a[0]-b[0],a[1]-b[1]))}
 canvas.onpointerdown=e=>{
  let [a,b]=pos(e);hideList();touches.set(e.pointerId,[a,b]);canvas.setPointerCapture(e.pointerId)
  drag=touches.size>1?null:{x,z,a,b,click:true}
 }
 canvas.onpointermove=e=>{
  if(!touches.has(e.pointerId))return
  const [a,b]=pos(e)
  if(touches.size>1){
   const prev=gap();touches.set(e.pointerId,[a,b]);let [p,q]=touches.values()
   scale(gap()/prev,(p[0]+q[0])/2,(p[1]+q[1])/2);return
  }
  if(!drag)return
  if(hypot(a-drag.a,b-drag.b)>4)drag.click=false
  if(!drag.click){x=drag.x-(a-drag.a)/zoom;z=drag.z+(b-drag.b)/zoom;draw()}
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(!touches.delete(e.pointerId))return
  if(e.type==='pointerup'&&drag?.click){
   const p=world(...pos(e))
   const hit=rail&&railFilter!==5&&rail.poi.find(r=>(railFilter<0||railFilter===r.type)&&hypot(p.x-r.x,p.z-r.z)*zoom<10)
   const gate=rail&&zoom>.88&&(railFilter===-1||railFilter===0)&&rail.gates.find(r=>hypot(p.x-r.x,p.z-r.z)*zoom<10)
   if(gate||hit)select(gate||hit,false)
   else if(inBounds(p.x,p.z))select({...p,name:'自选机位'},false)
   else{card.className='hintCard';card.innerHTML='<span class="tipLabel">请在地图范围内选点</span>'}
  }
  drag=null
 }
 canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(clamp(-e.deltaY*.003,-.66,.66)),e.offsetX,e.offsetY)}
 $('recenter').onclick=()=>{x=c.x;z=c.z;zoom=.51;draw()}
 $('fitMap').onclick=reset;$('zoomIn').onclick=()=>scale(2);$('zoomOut').onclick=()=>scale(.5)
 $('layer').onclick=()=>{relief=!relief;if(!shade.src)shade.src='./'+region+'/relief.webp';draw()}
 $('viewMap').onclick=picker
 img.onload=shade.onload=draw;img.src='./'+region+'/road.webp';if(relief)shade.src='./'+region+'/relief.webp'
 const observer=new ResizeObserver(resize)
 observer.observe(canvas);resize()
 if(marker)select(marker,false)
 return ()=>{dead=true;observer.disconnect();clearTimeout(timer);img.onload=shade.onload=null}
}
