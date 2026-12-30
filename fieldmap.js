import {cityNames,locations,vantage} from './route.js?v=14'
import {airViews} from './aerial.js?v=14'
import {additions} from './stops.js?v=14'
import {avenues,streets,lake,canal,loopRoad,ridgeRoad,freeway,districtAt} from './layout.js?v=14'
import {blocks} from './plots.js?v=14'
import {icon} from './icons.js?v=15'
export const namesEN=['Sunset Blvd','Hollywood Sign','Griffith Observatory','Skyline','Downtown','6th Street','Santa Monica Pier','Venice Beach','Beverly Hills','Classic Car','Chinatown','LAX',...additions.map(d=>d.en)]
const pois=locations.map(([x,z,,,mm,light],i)=>({i,x,z,mm,light,name:cityNames[i],en:namesEN[i]}))
for(const [j,v] of airViews(true).entries())pois.push({...v,i:locations.length+j,air:j,en:'Drone '+namesEN[v.station]})
const {min,max,hypot,abs,round}=Math
const clamp=(x,l,r)=>min(r,max(l,x))
const el=id=>document.getElementById(id)
let satellite=false
export const template=()=>'<section class="mapView"><canvas id="plan" aria-label="洛杉矶游戏地图，可拖动、缩放和选点"></canvas><div id="pins"></div>'+
 '<div class="searchWrap">'+icon('search')+'<input id="findPlace" type="search" placeholder="搜索洛杉矶机位" aria-label="搜索洛杉矶机位" enterkeyhint="search" autocomplete="off"><button id="viewMap" aria-label="返回机位相册">'+icon('photos')+'</button><div id="suggest" hidden></div></div>'+
 '<button id="layer">'+icon('layers')+'<span></span></button><div id="navBtns">'+[['recenter','我的位置','target'],['fitMap','全图','expand'],['zoomIn','放大地图','plus'],['zoomOut','缩小地图','minus']].map(([id,name,i])=>'<button title="'+name+'" aria-label="'+name+'" id="'+id+'">'+icon(i)+'</button>').join('')+
 '</div><div id="mapCard"></div><small id="scaleBar"></small></section>'
export function mountMap(c,place,completed,go){
 const cvs=el('plan'),ctx=cvs.getContext('2d'),pins=el('pins'),card=el('mapCard'),search=el('findPlace'),matches=el('suggest')
 const img=new Image()
 let x=-6,z=14,w,h,fit=1,zoom=1,selected=null,drag,points=new Map(),destroyed=false
 const X=u=>w/2+(u-x)*zoom,Y=v=>h/2+(z-v)*zoom
 const world=(a,b)=>[x+(a-w/2)/zoom,z-(b-h/2)/zoom]
 const btns=pois.map(p=>{
  const b=document.createElement('button')
  b.className='mapPin'+(p.height?' aircraft':'')+(completed.includes(p.i)?' finished':'')
  b.setAttribute('aria-label',p.name)
  b.title=p.name
  b.innerHTML='<i>'+icon(p.height?'drone':completed.includes(p.i)?'ok':'camera')+'</i>'
  b.onclick=()=>{
   if(!b.group)return select(p)
   const g=b.group
   overview()
   x=g.x;z=g.z;zoom=max(2.5,fit*1.7)
   draw()
  }
  pins.appendChild(b)
  return b
 })
 function resize(){
  const r=cvs.getBoundingClientRect()
  if(!r.width||!r.height||destroyed||w===r.width&&h===r.height)return
  const first=!w||zoom===fit&&!selected
  const ratio=min(window.devicePixelRatio||1,2.5)
  w=r.width;h=r.height
  cvs.width=round(w*ratio);cvs.height=round(h*ratio)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  fit=max(.26,min((w-42)/345,(h-112)/414))
  if(first&&!search.value&&matches.hidden)overview();else{zoom=max(zoom,fit);draw()}
 }
 function overview(){
  selected=null;zoom=fit;x=-5;z=13+22/fit;matches.hidden=true;search.value=''
  card.innerHTML='<span class="tipLabel">'+icon('pin')+'点机位看预览，点空地自由选点</span>';card.className='hintCard'
  draw()
 }
 function line(pts,col,px,fill=false){
  ctx.beginPath()
  for(let i=0;i<pts.length;i++){const [u,v]=pts[i];if(i)ctx.lineTo(X(u),Y(v));else ctx.moveTo(X(u),Y(v))}
  if(fill){ctx.fillStyle=col;ctx.fill()}
  else{ctx.strokeStyle=col;ctx.lineWidth=px;ctx.stroke()}
 }
 function rect(u,v,a,b,color){ctx.fillStyle=color;ctx.fillRect(X(u-a/2),Y(v+b/2),a*zoom,b*zoom)}
 function circle(a,b,r,col,stroke=0){
  ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2)
  if(stroke){ctx.lineWidth=stroke;ctx.strokeStyle=col;ctx.stroke()}
  else{ctx.fillStyle=col;ctx.fill()}
 }
 function label(t,a,b,size,col,weight=600,angle=0){
  ctx.save();ctx.translate(a,b);ctx.rotate(angle)
  ctx.font=weight+' '+size+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.lineWidth=3.4;ctx.strokeStyle=satellite?'#132330ac':'#ffffffde';ctx.strokeText(t,0,0)
  ctx.fillStyle=satellite?'#fff':col;ctx.fillText(t,0,0);ctx.restore()
 }
 function streetsLayer(){
  ctx.fillStyle='#eaece8';ctx.fillRect(0,0,w,h)
  rect(0,-610,2200,996,'#96cce9')
  rect(0,-97,2000,30,'#f7e8c6')
  rect(-54,-135,11.1,109,'#fcf6ed');rect(-54,-166,34,50,'#f4edde')
  line([[-700,700],[-33,700],[-47,140],[-55,73],[-72,49],[-196,44],[-296,-82],[-700,-82]],'#b5d9ac',1,true)
  for(let j=0;j<7;j++)line(ridgeRoad.map(([x,z])=>[x-8,z-21*j]),'#a4cd9d',1)
  for(let [X,Z,W,D] of blocks)rect(X,Z,W,D,Z>120?'#ced5d8':Z>48?'#d6d9df':'#dadad7')
  rect(116,184,30,13,'#bddcae')
  rect(-23,-94,15,20,'#8ecab8')
  rect(65,153,13,39,'#f7e7d7')
  rect(141,-50,50,28,'#d1dce6')
  rect(111,81,119,16,'#c4c9c5');rect(111,81,119,6,'#8dc9ea')
  circle(X(lake.x),Y(lake.z),16.5*zoom,'#a9d89f')
  circle(X(lake.x),Y(lake.z),13.8*zoom,'#82c2e7')
  rect(canal.x,canal.z,8.81,26,'#83c9ed');rect(65,-45,13,2.5,'#fff')
  const roads=[]
  for(const u of avenues)roads.push([[u,-76],[u,u< -49?49:215]])
  for(const v of streets)roads.push([[v<45?-241:-51,v],[220,v]])
  roads.push([[-220,-76],[219,-76]])
  ctx.lineCap='round';ctx.lineJoin='round'
  for(let path of [loopRoad,ridgeRoad])line(path,'#f7f9f6',max(1,zoom*2.5))
  for(const r of roads)line(r,'#c0c7ca',max(4,zoom*6.3))
  for(const r of roads)line(r,'#fff',max(2.8,zoom*5.1))
  for(let u of [-98,0,91])line([[u,-67],[u,u===-98?49:210]],'#fff0b4',max(2.7,zoom*4.9))
  line(freeway,'#e2b368',max(5,zoom*7.6));line(freeway,'#ffdb86',max(3.6,zoom*6.2))
  if(zoom>2.7){
   for(const [text,u,v] of [['Pacific Ave',-106,-76],['Wilshire Blvd',-78,-28],['Sunset Blvd',-27,18],['6th St',78,101],['Broadway',12,128],['Ocean Front Walk',27,-76],['Alameda St',97,211]])
    label(text,X(u),Y(v),11,'#626e76',500)
   for(let [t,u,v] of [['Vine St',0,46],['Rodeo Dr',-98,4],['Grand Ave',0,166],['Arts District',114,114]])label(t,X(u),Y(v),11,'#697880',500,-Math.PI/2)
  }
 }
 // Group close locations on small displays. A tap opens the district at street scale.
 function clusters(){
  const groups=[]
  for(const p of pois){
   let g=zoom<1.3&&p!==selected&&groups.find(g=>g.p!==selected&&hypot(p.x-g.x,p.z-g.z)*zoom<36)
   if(!g){groups.push({p,x:p.x,z:p.z,n:1});continue}
   g.n++;g.x+=(p.x-g.x)/g.n;g.z+=(p.z-g.z)/g.n
  }
  return groups
 }
 function draw(){
  if(!w||destroyed)return
  x=clamp(x,-168,161);z=clamp(z,-204,220)
  ctx.clearRect(0,0,w,h)
  if(satellite&&img.naturalWidth){
   const bg=ctx.createLinearGradient(0,Y(-95),0,Y(-138))
   bg.addColorStop(0,'#526e61');bg.addColorStop(1,'#235e82')
   ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
   ctx.drawImage(img,X(-200),Y(240),400*zoom,460*zoom)
  }else streetsLayer()
  // Leave an explicit border on the compressed, traversable play area.
  ctx.lineWidth=1.1;ctx.setLineDash([4.5,4.5]);ctx.strokeStyle=satellite?'#ffffff93':'#708e9799'
  ctx.strokeRect(X(-170),Y(218),332*zoom,426*zoom);ctx.setLineDash([])
  el('layer').querySelector('span').textContent=satellite?'街道':'航拍图'
  el('layer').setAttribute('aria-label',satellite?'街道':'航拍图')
  const compact=w<600||h<490
  const size=compact?29:32
  let occupied=c.city?[[X(c.x),Y(c.z),11,11]]:[],pointers=[]
  const boxFree=(a,b,r,s)=>!occupied.some(([X,Y,W,H])=>abs(X-a)<W+r&&abs(Y-b)<H+s)
  const visible=new Set()
  for(let g of clusters()){
   const {p,n}=g
   let b=btns[p.i],px=X(g.x),py=Y(g.z)
   if(px< -10||px>w+10||py< -10||py>h+20)continue
   visible.add(b)
   if(n>1){
    b.classList.add('mapGroup')
    b.group=g
    b.dataset.count=n
    b.title=districtAt(g.x,g.z)+'附近 · '+n+' 个机位，点按展开'
    b.setAttribute('aria-label',b.title)
   }else if(b.group){
    b.classList.remove('mapGroup')
    b.group=null;b.title=p.name
    b.setAttribute('aria-label',p.name)
   }
   let a=px,y=py-11
   // Deconflict the nearby stations. Leader lines keep the actual locations visible.
   for(let i=0;!boxFree(a,y,size*.5,size*.5)&&i<56;i++){
    const angle=i*2.4,r=7*Math.sqrt(i+2)
    a=px+Math.cos(angle)*r;y=py-10+Math.sin(angle)*r
   }
   if(hypot(a-px,y-py)>17){
    ctx.strokeStyle=satellite?'#fff':'#6d828f';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(a,y);ctx.stroke();circle(px,py,2,ctx.strokeStyle)
   }
   b.style.left=a+'px';b.style.top=y+'px';b.classList.toggle('chosenPin',p===selected)
   occupied.push([a,y,size*.55,size*.55]);pointers.push([n>1?{name:districtAt(g.x,g.z),group:true}:p,a,y])
  }
  for(const b of btns)b.hidden=!visible.has(b)
  function writeFree(text,a,b,width,sz,col){
   if(a-width<6||a+width>w-6||b<12||b>h-13||!boxFree(a,b,width,9))return false
   label(text,a,b,sz,col,650);occupied.push([a,b,width,9]);return true
  }
  for(const [p,a,b] of pointers){
   const sz=compact?11:13,W=sz*p.name.length*.5+1.5
   for(const [u,v] of [[0,23],[W+19,0],[-W-19,0],[0,-23]])
    if(writeFree(p.name,a+u,b+v,W,sz,p.group?'#1b5696':p.height?'#723aa5':'#384e62'))break
  }
  for(const [t,u,v] of [['格里菲斯公园',-119,186],['西区',-126,-27],['好莱坞',-44,36],['洛杉矶河',113,81],['太平洋',-123,-157],['市中心',14,174],['圣莫尼卡',-113,-71],['帕萨迪纳方向',129,230]]){
   writeFree(t,X(u),Y(v),t.length*7,13,t==='太平洋'?'#357895':'#6d8174')
  }
  if(c.city){
   const a=X(c.x),b=Y(c.z),ang=c.yaw-Math.PI/2
   ctx.fillStyle='#2576fd39';ctx.beginPath();ctx.moveTo(a,b);ctx.arc(a,b,32,ang-.52,ang+.52);ctx.fill()
   circle(a,b,8,'white');circle(a,b,6,'#1878ec')
  }
  if(selected&&selected.i==null){
   circle(X(selected.x),Y(selected.z),11,'#fff',5)
   circle(X(selected.x),Y(selected.z),10,'#0b907d',3)
   circle(X(selected.x),Y(selected.z),3.5,'#0b907d')
  }
  if(!selected&&card.querySelector('.tipLabel svg')){
   const tip=zoom<1.3?'点数字展开，点空地自由选点':'点机位看预览，点空地自由选点'
   if(card.firstChild.lastChild.nodeValue!==tip)card.firstChild.lastChild.nodeValue=tip
  }
  const unit=[100,50,20,10,5,2].find(d=>d*zoom<=88)||2
  el('scaleBar').style.width=unit*zoom+'px';el('scaleBar').textContent=unit+' m'
 }
 function select(p,focus=false){
  matches.hidden=true;search.blur();search.value='';selected=p
  if(focus||X(p.x)<58||X(p.x)>w-65||Y(p.z)<82||Y(p.z)>h-131){
   zoom=max(zoom,2.5,fit*1.72);x=p.x;z=p.z-13/zoom
  }
  const custom=p.i==null
  const descriptor=custom?'自由选点 · '+(c.city?round(hypot(p.x-c.x,p.z-c.z))+' m':'洛杉矶'):['晴天','日落','蓝调'][p.light]+' · '+(p.height?p.height+' m 高空':vantage(p.i,innerWidth,innerHeight).focal+' mm')
  card.className='poiCard'
  card.innerHTML=(custom?'':'<img src="./places/la'+p.i+'.jpg?v=14" alt="">')+
   '<div><strong>'+p.name+'</strong><small>'+descriptor+'</small></div>'+
   (custom?'<button id="groundGo">地面</button><button id="mapGo">航拍</button>':'<button id="mapGo">去拍摄</button>')+
   '<button id="clearPin" aria-label="取消选点">'+icon('close')+'</button>'
  if(custom)el('groundGo').onclick=()=>go(p,false)
  el('mapGo').onclick=()=>go(p,true)
  el('clearPin').onclick=()=>{selected=null;card.className='hintCard';card.innerHTML='';draw()}
  draw()
 }
 function scaleAt(f,a=w/2,b=h/2){
  const [u,v]=world(a,b)
  zoom=clamp(zoom*f,fit,max(12,fit*9))
  x=u-(a-w/2)/zoom;z=v+(b-h/2)/zoom
  draw()
 }
 cvs.onwheel=e=>{e.preventDefault();scaleAt(Math.exp(clamp(-e.deltaY*.0019,-.56,.56)),e.offsetX,e.offsetY)}
 const local=e=>{const r=cvs.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 const distance=()=>{const [a,b]=points.values();return max(3,hypot(a[0]-b[0],a[1]-b[1]))}
 cvs.onpointerdown=e=>{
  if(e.button!==0)return
  search.blur();matches.hidden=true
  const [a,b]=local(e);points.set(e.pointerId,[a,b])
  try{cvs.setPointerCapture(e.pointerId)}catch{}
  drag=points.size===1?{a,b,x,z,click:true}:{click:false,multi:true}
 }
 cvs.onpointermove=e=>{
  if(!points.has(e.pointerId)||!drag)return
  const [a,b]=local(e)
  if(points.size>1){
   const prev=distance();points.set(e.pointerId,[a,b])
   const [u,v]=points.values()
   scaleAt(distance()/prev,(u[0]+v[0])/2,(u[1]+v[1])/2);return
  }
  if(drag.multi)return
  points.set(e.pointerId,[a,b])
  if(hypot(a-drag.a,b-drag.b)>4)drag.click=false
  if(!drag.click){x=drag.x-(a-drag.a)/zoom;z=drag.z+(b-drag.b)/zoom;draw()}
 }
 cvs.onpointerup=cvs.onpointercancel=cvs.onlostpointercapture=e=>{
  if(!points.delete(e.pointerId))return
  if(drag?.click&&e.type==='pointerup'){
   const [u,v]=world(...local(e))
   if(u< -170||u>162||v< -208||v>218){
    selected=null;card.className='hintCard';card.innerHTML='<span class="tipLabel">这里超出了游戏边界，请在城区或近海选点</span>';draw()
   }else select({x:u,z:v,name:districtAt(u,v)})
  }
  if(points.size===0)drag=null
 }
 el('zoomIn').onclick=()=>scaleAt(1.58)
 el('zoomOut').onclick=()=>scaleAt(1/1.58)
 el('fitMap').onclick=overview
 el('recenter').hidden=!c.city
 el('recenter').onclick=()=>{overview();x=c.x;z=c.z;zoom=max(zoom,3.7);draw()}
 el('layer').onclick=()=>{satellite=!satellite;if(satellite&&!img.src)img.src='./overhead.jpg?v=14';draw()}
 img.onload=draw
 if(satellite)img.src='./overhead.jpg?v=14'
 search.onfocus=search.oninput=()=>{
  const q=search.value.trim().toLowerCase()
  const list=pois.filter(p=>(p.name+' '+p.en).toLowerCase().includes(q))
  matches.innerHTML=list.map(p=>'<button data-result="'+p.i+'">'+icon(p.height?'drone':'pin')+'<b>'+p.name+'</b><small>'+p.en+'</small></button>').join('')||'<p>没有匹配的机位</p>'
  matches.hidden=false
  for(let b of matches.querySelectorAll('button'))b.onclick=()=>select(pois[+b.dataset.result],true)
 }
 search.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();matches.querySelector('button')?.click()}
  if(e.key==='Escape'&&!matches.hidden){e.preventDefault();matches.hidden=true;search.blur()}
 }
 const observer=new ResizeObserver(resize)
 observer.observe(cvs);resize()
 return ()=>{destroyed=true;observer.disconnect();points.clear();img.onload=null}
}
