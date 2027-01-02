import {anaRoutes,anaView} from './orange.js?v=26'
import {routes as hkRoutes,rideView as hkView} from './hktrips.js?v=25'
import {advance,conditions,caption,reference,period,hhmm,hours,skies,presets,validSky} from './climate.js?v=23'
import {briefs,nearbyBrief,stepHint,checkShot} from './briefs.js?v=26'
import {rooms,roomView} from './rooms.js?v=26'
import {createMouseLook,mouseDelta} from './mouselook.js?v=17'
import {createKeyboard,keyCode,keyEditor} from './keyboard.js?v=19'
import {spots} from './spots.js?v=26'
import {coordText,cityName,region,shenzhen,hongkong} from './earth.js?v=26'
import {metroTemplate,mountRegion,drawMini,credit,nearestPlace,clearMark} from './regionmap.js?v=26'
import {siteAt,waitingRegion,requestFrame,followRegion,clearRegion,regionalCeiling,streetNames,streetIndex,closestStreet} from './range.js?v=26'
import {mountMap,template} from './fieldmap.js?v=23'
import {districtAt} from './layout.js?v=14'
import {airViews} from './aerial.js?v=14'
import {icon} from './icons.js?v=23'
import {picker} from './atlas.js?v=23'
import {cityNames,coastNames,cityLessons,locations,vantage,gradeCity} from './route.js?v=23'
import {gears,driveInput,navigate,takeOff,land,altitude,ceiling,minPitch} from './navigation.js?v=26'
import {createCity} from './losangeles.js?v=23'
import {load,project,view,clamp,pick,clearWorld} from './engine.js?v=23'
import {ground,tower,create} from './coast.js?v=23'
import {projection,angleOfView,homeAngles,panDelta,lenses,zoomOnPoint} from './camera.js?v=14'
import {initPreview,draw,gpuPreview,weatherLayer,longExposure,fly,exposure,capture,visible,focusAt} from './lens.js?v=23'
const routes=hongkong?hkRoutes:anaRoutes,rideView=hongkong?hkView:anaView
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)]
const {sin,cos,PI,min,max,round,abs,atan2,hypot,log2}=Math
const dialog=$('dialog'),param=$('param')
const modes={P:'程序自动',A:'光圈优先',S:'快门优先',M:'手动曝光'}
const modeText={P:'自动搭配光圈和快门，专注构图。',A:'自己选景深，相机配快门。',S:'自己控制动作清晰度，相机配光圈。',M:'光圈、快门和感光度都由你决定。'}
const times=['晴天','日落','蓝调']
const coastLessons=[
 ['灯塔三分法','把灯塔放在画面右侧三分线上','打开右上角九宫格，拖动画面，让右侧竖线穿过灯塔，保留完整塔顶与塔底。','主体放在三分线上，左边可以留给辽阔的海面。'],
 ['远处的白帆','用 50 mm 以上的焦距拍下帆船','点右边的 ＋ 或滚动鼠标滚轮，拉到 50–85 mm。让黄白帆船完整入镜，点一下船帆对焦。','同一个机位，焦距越长，视角越窄，帆船在画面里就越大。'],
 ['花丛里的光','用大光圈对焦 4 米内的前景','把光圈调到 F2.8 或更大（数字更小），点近处的花朵或木桩对焦。留一点远景，看看背景的变化。','光圈越大、对焦距离越近，焦平面前后看起来清楚的范围就越小。'],
 ['定格海鸥','用 1/1000 秒或更快的快门','点快门数值，选 1/1000 秒或更快。抬起镜头，等海鸥飞进画面按下快门。','更短的曝光时间，能让飞鸟在照片里的移动痕迹变短。'],
 ['日落时分','手动曝光，拍一张海边日落','选择日落和 M 模式。注意曝光刻度，试着用 F5.6、1/60 秒、ISO 100 拍下太阳。','曝光表的 0 是测光参考。拍晚霞时，稍微降低曝光也可以保留天空的颜色。']
]
const lists={a:[1.4,2,2.8,4,5.6,8,11,16,22],t:[1,2,4,8,15,30,60,125,250,500,1000,2000,4000,8000],iso:[100,200,400,800,1600,3200,6400,12800],ev:Array.from({length:19},(_,i)=>(i-9)/3),focal:Array.from({length:188},(_,i)=>i+13)}
const titles={a:'光圈',t:'快门速度',iso:'感光度',ev:'曝光补偿',focal:'镜头焦距',mode:'拍摄模式'}
const tips={a:'F 值越小，进光越多，背景越容易虚化。点近处的花草试试看。',t:'分母越大，快门越快。用 1/1000 秒定格飞机或海鸥，再试试 1/8 秒的拖影。',iso:'提升 ISO 能让画面变亮，也会增加颗粒。光线充足时优先用 ISO 100。',ev:'向左减曝光，向右加曝光。亮部太白时，试试 −0.7 EV。',focal:'短焦能容纳更多风景，长焦能突出远处的主体。变焦时，相机的位置不变。'}
let c={x:0,y:9.3,z:0,yaw:0,pitch:-.012,focal:28,focus:35,mode:'P',a:5.6,t:500,iso:100,ev:0,light:0}
let launchTime=0,velocityX=0,velocityZ=0
let spot='',gear=0,previousTilt=-.39,blockAt=0
let pointer=null,liftPointer=null,lift=0,inputTime=0,stickTime=0,liftTime=0
let fine=false,rate=1,arrowStart=0
let task=0,done=[],grid=false,sound=true,high=true,active='',clock=0,ready=false,shooting=false,dirty=false,busy=false,movement=0,focus=null,db,photos=[],place=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let dynamic=!reduced,paused=false,sky=validSky(),skyTime=0,climateAt=-1
let skyChanged=false
let motion,loadingMotion,cityTime=0,lastCityFrame=0,wasPopulated=false
let noticeTimer,animation=0,last=0,frameAt=0,moved=0,keys=new Set(),joy=[0,0],startDrag=null,touches=new Map(),pinch=null
let stations=cityNames,lessons=cityLessons,cityDone=[],coastDone=[],firstCity=true
const kb=createKeyboard(gears)
const desktop=matchMedia('(any-pointer: fine) and (min-width: 700px)')
const editor=keyEditor(kb,$,all,modal,updateKeys,settings)
let clearKeyboard=()=>keys.clear(),mouseLook
function mousePrompt(){
 const key=kb.label('mouseLook')
 return key?key+(kb.bindings.mouseLook==='Backquote'?'（Esc 下方）':''):''
}
const hintOn=()=>desktop.matches&&kb.hints
function updateGearHint(){
 const label=kb.standardGears()?'1–7':kb.label('gear'+gear)
 $('gearControl').dataset.hint=hintOn()?label:''
 $('speedSelect').title='选择移动速度'+(hintOn()&&label?' · '+(kb.standardGears()?'':'当前档 ')+label:'')
}
function updateKeys(){
 const on=hintOn()
 $('game').classList.toggle('keyMode',on)
 $('mouseLook').hidden=!desktop.matches
 if(!desktop.matches)mouseLook?.release()
 $('keyHints').hidden=!desktop.matches
 $('keyHints').setAttribute('aria-pressed',kb.hints)
 for(const [id,name] of kb.items){
  if(id.startsWith('gear'))continue
  const el=(['forward','back','left','right','lookUp','lookDown','lookLeft','lookRight'].includes(id))?$(id+'Cap'):$(id)
  const label=kb.label(id)
  const cap=el.id.endsWith('Cap')
  if(cap){
   el.textContent=label||'·'
   el.classList.toggle('longKey',label.length>2)
   continue
  }
  el.dataset.hint=on?label:''
  el.title=(id==='keyHints'?(on?'隐藏按键提示':'显示按键提示'):name)+(on&&label?' ('+label+')':'')
  const code=kb.bindings[id]
  if(code)el.setAttribute('aria-keyshortcuts',code==='Backquote'?'`':code==='Equal'?'=':code==='Minus'?'-':code.replace(/^(Key|Digit)/,''))
  else el.removeAttribute?.('aria-keyshortcuts')
 }
 updateGearHint()
}
function toggleHints(){
 const saved=kb.toggle()
 updateKeys()
 const message=kb.hints?'已显示按键提示':'已隐藏按键提示，快捷键仍可用'
 if(!dialog.open)notice(message+(saved?'':' · 仅本次生效'))
}
function keyboardGuide(){
 if(!desktop.matches)return ''
 const group=ids=>ids.map(id=>kb.label(id)?'<span><kbd>'+kb.label(id)+'</kbd> '+kb.labels[id]+'</span>':'').join('')
 const how=mousePrompt()?'按 '+mousePrompt()+' 或点':'点'
 return '<h3>鼠标自由视角</h3><p>'+how+'「自由视角」，移动鼠标就能转向。单击左键对焦画面中心，滚轮变焦。'+(mousePrompt()?'再按一次切换键，或按 Esc':'按 Esc')+' 显示光标，之后仍可按住左键拖动取景。打开菜单时会自动显示光标。若浏览器不允许锁定鼠标，可在窗口内转向，移出窗口就会退出。</p><h3>当前键位</h3><div class="keyGuide">'+group(kb.items.map(([id])=>id))+'<span><kbd>Esc</kbd> 关闭</span></div><p>点右上角键盘图标可开关提示。在「游戏设置」里可修改键位。</p>'
}
const pad=n=>String(n).padStart(2,'0')
function enter(city){
 stopTrip();delete c.showAt
 beforeRain=null
 if(c.metro){clearRegion();c.metro=false;c.city=undefined;delete c.env;delete c.sheltered;showRegion(false)}
 if(c.city!==city){
  clearWorld()
  city?createCity():create()
 }
 c.city=city
 stations=city?cityNames:coastNames
 lessons=city?cityLessons:coastLessons
 done=city?cityDone:coastDone
 task=0;place=0
}
const fmt=(k,v)=>k==='a'?'F'+v:k==='t'?v===1?'1″':'1/'+v:k==='ev'?(v>0?'+':'')+v.toFixed(1):k==='focal'?v+' mm':k==='iso'?'ISO '+v:v
const nearest=(a,n)=>a.reduce((x,y)=>abs(log2(y/n))<abs(log2(x/n))?y:x)
function meter(){
 let ref=reference(c)
 let power=ref/2**c.ev*c.iso/100
 if(c.mode==='P'){
  c.a=5.6;c.t=nearest(lists.t,power/(c.a*c.a));c.a=nearest(lists.a,sqrtPos(power/c.t))
 }else if(c.mode==='A')c.t=nearest(lists.t,power/(c.a*c.a))
 else if(c.mode==='S')c.a=nearest(lists.a,sqrtPos(power/c.t))
 if(c.ev!==0&&c.mode!=='M'){
  if(c.mode==='S')c.a=clamp(round(10*sqrtPos(power/c.t))/10,1.4,22)
  else c.t=clamp(round(power/(c.a*c.a)),1,8000)
 }
}
function sqrtPos(n){return Math.sqrt(max(.0001,n))}
function notice(s){clearTimeout(noticeTimer);$('notice').textContent=s;$('notice').hidden=false;noticeTimer=setTimeout(()=>$('notice').hidden=true,2350)}
function save(){try{localStorage.setItem('suntrail.v1',JSON.stringify({done:coastDone,cityDone,city:c.city,sound,high,rate,dynamic,sky}))}catch{}}
try{let opts=JSON.parse(localStorage.getItem('suntrail.v1'));if(opts){sky=validSky(opts.sky);coastDone=opts.done||[];cityDone=opts.cityDone||[];firstCity=opts.city??true;sound=opts.sound??true;high=opts.high??true;if(typeof opts.dynamic==="boolean")dynamic=opts.dynamic;rate=clamp(Number(opts.rate)||1,.25,1.5)}}catch{}
function openDB(){
 if(!window.indexedDB)return
 let req=indexedDB.open('suntrail-pictures',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('roll',{keyPath:'id'})
 req.onsuccess=()=>{db=req.result;let q=db.transaction('roll').objectStore('roll').getAll();q.onsuccess=()=>{photos=q.result.reverse();albumIcon()}}
}
function store(p,remove=false){
 if(!remove){photos.unshift(p)}else photos=photos.filter(t=>t.id!==p.id)
 let extra=photos.splice(24)
 albumIcon()
 if(!db)return
 try{
  let tx=db.transaction('roll','readwrite'),s=tx.objectStore('roll')
  if(remove)s.delete(p.id);else s.put(p)
  extra.forEach(row=>s.delete(row.id))
  tx.onabort=()=>{db=null;notice('存储空间不足，请及时下载照片')}
 }catch{db=null}
}
function albumIcon(){
 $('count').textContent=photos.length||''
 $('preview').innerHTML=photos.length?'':icon('photos')
 $('preview').style.backgroundImage=photos.length?'url('+photos[0].src+')':''
}
function update(){
 meter()
 $('place').textContent=spot||stations[place]
 $('region').dataset.map=(hongkong?'香港':shenzhen?'深圳':'LA')+' 1∶1'
 $('region').textContent=c.metro?cityName:c.city?'洛杉矶':'海岸'
 $('area').textContent=c.metro?cityName:c.city?'洛杉矶':'白帆海岸'
 $('time').textContent=caption(c)
 $('weather').innerHTML=icon((c.metro&&[null,'cloud','mist','drizzle','thunder','cloud'][skies.indexOf(c.env?.label)])||['sun','sunset','moon'][c.light])
 $('mode').querySelector('b').textContent=c.mode;$('mode').querySelector('span').textContent=modes[c.mode]
 for(let k of ['a','t','iso','focal']){
  let b=k==='focal'?$('focal'):document.querySelector('[data-key='+k+']')
  b.querySelector('strong').textContent=k==='a'||k==='t'?fmt(k,c[k]):c[k]
 }
 let ev=exposure(c);if(abs(ev)<.14)ev=0
 $('evValue').textContent=fmt('ev',ev)
 $('meter').querySelector('b').style.left=(50+clamp(ev,-3,3)*16)+'%'
 $('plus').disabled=c.focal>=200;$('minus').disabled=c.focal<=13
 $('grid').hidden=!grid;$('gridToggle').setAttribute('aria-pressed',grid)
 $('taskTitle').textContent=task<0?'自由拍摄':lessons[task][0]
 $('taskDesc').textContent=task<0?'随心探索，点击这里选择练习':lessons[task][1]
 $('progress').textContent=(task<0?pad(done.length):pad(task+1))+' / '+pad(lessons.length)
 $('progressBars').innerHTML=lessons.map((_,i)=>'<i class="'+(done.includes(i)||i===task?'on':'')+'"></i>').join('')
}
// Keep the selected world point on the focus plane when moving or turning.
function trackFocus(){
 if(!focus)return
 const x=focus[0]-c.x,y=focus[1]-c.y,z=focus[2]-c.z
 const along=x*sin(c.yaw)+z*cos(c.yaw)
 const d=along*cos(c.pitch)+y*sin(c.pitch)
 const w=innerWidth,h=innerHeight
 const f=projection(w,h,c.focal)
 if(d<=.07||abs(x*cos(c.yaw)-z*sin(c.yaw))*2*f>w*d||abs(y*cos(c.pitch)-along*sin(c.pitch))*2*f>h*d){
  resetFocus();return
 }
 c.focus=d
}
function focusMark(){
 let el=$('reticle')
 if(focus){
  let [u,v,d]=project(...focus),{W,H}=view()
  if(d<=0)return
  el.style.left=u/W*100+'%';el.style.top=v/H*100+'%';el.classList.add('lock')
  $('focusText').textContent=c.focus>=150?'∞':c.focus.toFixed(1)+' m'
 }else{el.style.left='50%';el.style.top='50%';el.classList.remove('lock');$('focusText').textContent=''}
}
function resetFocus(){focus=null;c.focus=35;focusMark()}
function focusOn(x,y){
 let {W,H,F,sw,cw,cp,sp}=view()
 let d=c.focus=focusAt(x,y)
 let u=(x-.5)*W/F,v=(.5-y)*H/F,a=cp-v*sp
 focus=[c.x+d*(a*sw+u*cw),c.y+d*(sp+v*cp),c.z+d*(a*cw-u*sw)]
 focusMark();dirty=true
}
function resize(){
 if(c.city){
  if(!moved){
   const view=vantage(place,innerWidth,innerHeight)
   c.pitch=view.pitch;c.yaw=view.yaw
   if(!customZoom)c.focal=view.focal
   update()
  }
 }else if(!moved&&place===0&&task<=0)[c.yaw,c.pitch]=homeAngles(innerWidth,innerHeight)
 dirty=true
}
let customZoom=false
function locate(i=0){
 stopMoving()
 c.flying=false;spot='';travelUI()
 place=i;customZoom=false
 if(c.city){
  const {light,...settings}=vantage(i,innerWidth,innerHeight)
  Object.assign(c,settings)
  clock=0;moved=false;resetFocus();dirty=true;update();return
 }
 let v=[[0,0,...homeAngles(innerWidth,innerHeight),28],[-1.72,1.6,-.218,-.132,35],[.36,1.05,.235,-.28,35],[4.4,20,.18,.44,24]][i]
 ;[c.x,c.z,c.yaw,c.pitch,c.focal]=v
 c.y=ground(c.x,c.z)+1.66
 resetFocus();moved=false;dirty=true;update()
}
function lesson(i){
 closeAll();task=i
 if(i<0){update();notice('自由拍摄 · 保留当前相机设置');return}
 Object.assign(c,{a:5.6,t:500,mode:'P',ev:0,iso:100,light:0})
 if(c.city){
  c.light=locations[i][5]
  grid=i===7
  locate(i)
  notice(cityLessons[i][1])
  return
 }
 grid=i===0
 locate([0,1,2,0,0][i])
 if(i===3){c.pitch=.205;c.focal=35;c.yaw=-.065;clock=0}
 if(i===4){c.light=1;c.pitch=.022;c.yaw=-.04;c.mode='M';c.t=250;c.a=5.6}
 dirty=true;update();notice(['九宫格已打开，试着拍下整座灯塔','拉近镜头，点一下黄白色船帆','点近处的花草，再把光圈开大','点快门数值，切换到高速快门','现在是手动模式，试着把曝光调到 0'][i])
}
function currentHome(){
 if(c.metro)return travel(homeSpot,homeAir)
 if(c.city||task<0){locate(place);notice('已回到'+stations[place]);return}
 if(task===1)locate(1)
 else if(task===2)locate(2)
 else{locate(0);if(task===3){c.pitch=.205;c.yaw=-.065;c.focal=35;update()}if(task===4){c.yaw=-.04;c.pitch=.022}}
 notice('已回到推荐机位')
}
function closeParam(){
 active='';param.hidden=true;all('.active').forEach(b=>b.classList.remove('active'))
}
let unmap
function closeAll(){
 mouseLook?.release()
 editor.cancel()
 unmap?.();unmap=null
 stopMoving();closeParam()
 if(dialog.open)dialog.close()
 $('game').focus({preventScroll:true})
}
dialog.addEventListener('cancel',e=>{e.preventDefault();closeAll()})
function modal(title,html,wide=false){
 mouseLook?.release()
 editor.cancel()
 unmap?.();unmap=null
 closeParam();stopMoving()
 dialog.className=wide?'wide':''
 dialog.innerHTML='<div class="spread head"><h2>'+title+'</h2><button class="mini" aria-label="关闭" id="close">'+icon('close')+'</button></div>'+html
 $('close').onclick=closeAll
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
dialog.addEventListener('click',e=>{if(e.target===dialog){let b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeAll()}})
function sliderPos(k){let list=lists[k],x=list.indexOf(c[k]);return x>=0?x:list.indexOf(nearest(list,c[k]))}
function setKey(k,v){
 if(k!=='focal')beforeRain=null
 if(k==='mode'){c.mode=v;c.ev=0}
 else{
  if(c.mode!=='M'&&k==='a')c.mode='A'
  if(c.mode!=='M'&&k==='t')c.mode='S'
  if(k==='focal')customZoom=true
  if(k==='focal'&&focus&&zoomOnPoint(c,focus,v))moved=true
  c[k]=v
 }
 update();dirty=true
 if(active&&active===k&&$('reading')){
  $('reading').textContent=fmt(k,v)
  $('slider').value=lists[k].indexOf(v)
  if(k==='focal')lensInfo()
  if(k==='a'||k==='t')$('modeHint').textContent=modes[c.mode]+' · '
 }
}
function control(k){
 mouseLook?.release()
 if(active===k)return closeParam()
 closeParam();active=k;param.hidden=false
 let button=k==='focal'?$('focal'):document.querySelector('[data-key='+k+']')
 button.classList.add('active')
 let locked=k==='ev'&&c.mode==='M'
 let hdr=locked?'手动测光':titles[k]
 param.innerHTML='<div class="spread"><h3>'+hdr+' <span class="gold" id="reading"></span></h3><button class="mini" id="dismiss" aria-label="关闭">'+icon('close')+'</button></div>'
 if(k==='mode'){
  param.insertAdjacentHTML('beforeend',Object.keys(modes).map(m=>'<button class="modeRow '+(c.mode===m?'chosen':'')+'" data-m="'+m+'"><b>'+m+'</b><span>'+modes[m]+'<small>'+modeText[m]+'</small></span>'+(c.mode===m?icon('ok'):'')+'</button>').join(''))
  all('[data-m]').forEach(b=>b.onclick=()=>{setKey('mode',b.dataset.m);closeParam();notice(modes[c.mode]+'模式')})
 }else if(locked){
  $('reading').textContent=$('evValue').textContent+' EV'
  param.insertAdjacentHTML('beforeend','<p>手动模式下，曝光表显示与参考亮度的差距。偏暗就放慢快门、开大光圈或提高 ISO，偏亮就反向调节。</p>')
 }else{
  let list=lists[k],idx=sliderPos(k);$('reading').textContent=fmt(k,c[k])
  param.insertAdjacentHTML('beforeend','<div class="range"><button class="mini" id="lower" aria-label="减一档">'+icon('minus')+'</button><input type="range" id="slider" aria-label="'+hdr+'" min="0" max="'+(list.length-1)+'" value="'+idx+'"><button id="higher" class="mini" aria-label="加一档">'+icon('plus')+'</button></div><p><span class="gold" id="modeHint">'+(['a','t'].includes(k)?modes[c.mode]+' · ':'')+'</span>'+tips[k]+'</p>')
  if(k==='focal'){
   const presets=[13,24,50,85,200]
   param.querySelector('p').outerHTML='<div id="lensStops">'+presets.map(mm=>'<button data-mm="'+mm+'" aria-label="'+mm+' mm">'+mm+'</button>').join('')+'</div><p id="lensType"></p>'
   all('[data-mm]').forEach(b=>b.onclick=()=>setKey('focal',+b.dataset.mm))
   lensInfo()
  }
  $('slider').oninput=()=>setKey(k,list[Number($('slider').value)])
  $('lower').onclick=()=>setKey(k,list[max(0,sliderPos(k)-1)])
  $('higher').onclick=()=>setKey(k,list[min(list.length-1,sliderPos(k)+1)])
 }
 $('dismiss').onclick=closeParam
}
function lensInfo(){
 const mm=c.focal,category=mm<20?'超广角':mm<40?'广角':mm<70?'标准':mm<135?'中长焦':'长焦'
 all('[data-mm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mm===mm))
 $('slider').setAttribute('aria-valuetext',mm+' mm')
 $('lower').disabled=mm===13;$('higher').disabled=mm===200
 $('lensType').innerHTML='<b class="gold">'+category+' · 长边视角 '+angleOfView(mm).toFixed(1)+'°</b><br>'+(mm<20?'靠近前景，留意画面边缘的拉伸。':mm>=85?'打开「微调」，更容易对准远处的细节。':'先点主体再变焦，可保留它在画面里的位置。')
}
function zoom(dir){
 const next=dir>0?lenses.find(n=>n>c.focal):[...lenses].reverse().find(n=>n<c.focal)
 if(next!=null)setKey('focal',next)
}
let homeSpot=spots[0],homeAir=true
function syncSky(){
 const next=conditions(sky,skyTime,reduced)
 skyChanged=c.env?.key!==next.key
 c.env=next;c.light=next.light
}
// Rain is a temporary camera preset. Explicit exposure edits take ownership.
let beforeRain=null
function leaveRain(){
 if(beforeRain)Object.assign(c,beforeRain)
 beforeRain=null
}
function fixedLight(light){
 leaveRain()
 sky=validSky({minute:presets[light]});skyTime=0;climateAt=-1
 syncSky();paused=false;motionUI();save();dirty=true;update();closeAll()
}
function atmosphere(){
 const s={...sky}
 const choices=(pairs,attr)=>pairs.map(([v,name])=>'<button data-'+attr+'="'+v+'">'+name+'</button>').join('')
 modal('时间与天气','<div class="climate">'+
  '<div class="clockFace"><output id="solarTime"></output><span id="solarPhase"></span></div>'+
  '<input id="solar" aria-label="当地时间" type="range" min="0" max="1439" step="1" value="'+floorMinute(s.minute)+'">'+
  '<div class="climateGroup hours">'+choices(hours,'hour')+'</div>'+
  '<h3>昼夜循环</h3><div class="climateGroup">'+choices([[0,'固定'],[4,'4 分钟'],[12,'12 分钟'],[30,'30 分钟']],'speedday')+'</div>'+
  '<small>选择游戏里一天的实际时长。菜单打开时，时间暂停。</small>'+
  '<h3>天气</h3><div class="climateGroup climates">'+choices(skies.map((name,i)=>[i,name]),'climate')+'</div>'+
  '<small>自动变化会依次经历云雨、放晴和薄雾。雷雨有短暂的天空亮光。</small>'+
  '<div class="climateActions"><button id="localSky">跟随机位</button><button class="primary" id="applySky">应用时间与天气</button></div>'+
  '<button id="rainTake" class="line">雨夜慢门<span>22:00 · 1 秒 · ISO 100</span></button>'+
  '<small>'+(dynamic?'对准车道，在车灯经过时按快门。暂停后可拍清晰的对照照片。':'动态模式已关。在游戏设置里开启后，可以拍车灯轨迹。')+'</small></div>')
 function floorMinute(t){return Math.floor(t)}
 function refresh(){
  $('solar').value=floorMinute(s.minute)
  $('solarTime').textContent=hhmm(s.minute)
  $('solarPhase').textContent=period(s.minute)+' · '+skies[s.weather]
  $('solar').setAttribute('aria-valuetext',hhmm(s.minute))
  for(const [key,n] of [['hour',floorMinute(s.minute)],['speedday',s.rate],['climate',s.weather]]){
   all('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset[key]===n)))
  }
 }
 $('solar').oninput=e=>{s.minute=+e.target.value;refresh()}
 for(const [key,name] of [['hour','minute'],['speedday','rate'],['climate','weather']]){
  all('[data-'+key+']').forEach(b=>b.onclick=()=>{s[name]=+b.dataset[key];refresh()})
 }
 function apply(opt,rainPreset=false){
  if(!rainPreset)leaveRain()
  sky=opt;skyTime=0;climateAt=-1;paused=false
  syncSky();motionUI();update();save();closeAll();dirty=true
  notice(caption(c)+(sky.rate?' · '+sky.rate+' 分钟一天':''))
 }
 $('applySky').onclick=()=>apply({...s,fixed:true})
 $('localSky').onclick=()=>apply(validSky({minute:presets[homeSpot.light]??720}))
 $('rainTake').onclick=()=>{
  const {mode,a,t,iso,ev}=c
  beforeRain??={mode,a,t,iso,ev}
  Object.assign(c,{t:1,iso:100,mode:'S',ev:0})
  apply({minute:1320,weather:3,rate:0,fixed:true},true)
 }
 refresh()
}
function hasWeatherMotion(){
 return !!(sky.rate||sky.weather===6||!reduced&&sky.weather&&sky.weather!==5)
}
function motionUI(){
 const on=c.metro&&dynamic
 $('cityMotion').hidden=!c.metro||!dynamic&&!hasWeatherMotion()
 $('pauseCity').hidden=$('cityMotion').hidden
 $('pauseCity').setAttribute('aria-pressed',String(paused))
 $('pauseCity').setAttribute('aria-label',$('pauseCity').title=paused?'继续城市动态':'暂停城市动态')
 if(!on){
  motion?.releaseMotion();wasPopulated=false
 }else if(!motion&&!loadingMotion){
  // Do not hold the first static view, the practice scenes or the worker on this import.
  loadingMotion=import('./citymotion.js?v=26').then(m=>{motion=m;dirty=true}).catch(()=>{
   loadingMotion=null;dynamic=false;motionUI();notice('动态场景加载失败，点击开关可重试')
  })
 }
}
function toggleMotion(){
 if(trip)travel(spots[trip.stop])
 dynamic=!dynamic;paused=false
 motionUI();save();dirty=true
}
function compose(quality,fast=false,animationOnly=false){
 const active=c.metro&&dynamic&&motion
 const actors=active?motion.movingMesh(c,cityTime,high?110:57):null
 // Bound the software preview cost. Saved photos always use full resolution.
 const economy=c.metro&&(active||hasWeatherMotion())&&!gpuPreview()&&!paused&&quality!==2
 if(!animationOnly||actors||wasPopulated||skyChanged)draw(c,economy?-1:quality,fast,actors)
 if(c.metro){
  if(c.env?.rain)c.sheltered=!!indoor()
  weatherLayer(c,skyTime,quality===2,paused||reduced)
 }
 skyChanged=false
 wasPopulated=!!actors
}
function showRegion(value){
 motionUI()
 $('mission').hidden=value
 $('explore').hidden=!value
 $('radar').hidden=!value
 $('credits').hidden=!value
 $('credits').textContent=hongkong?'香港 · 地图来源':'© OpenStreetMap contributors'
 $('game').classList.toggle('inLA',value)
}
function currentStreet(){
 refreshExplore()
 const road=closestStreet(c.x,c.z,37)
 const {near,d}=nearestPlace(c.x,c.z)
 const street=road&&streetNames[road.row.m]
 const dist=hypot(homeSpot.x-c.x,homeSpot.z-c.z)
 spot=trip?routes[trip.id].name:indoor()?.name||((dist<92&&!homeSpot.room)?homeSpot.name:d<245?near.name:street||(d<2400?near.name+'附近':cityName+'区域'))
 $('place').textContent=spot
 $('streetName').textContent=street||spot
 $('radar').title=coordText(c.x,c.z)+' · 打开地图'
}
function mapNow(){
 if(!c.metro)return locationMenu(true,true)
 modal(cityName+'大地图',metroTemplate())
 dialog.className='mapPanel metroPanel'
 unmap=mountRegion(c,travel,regionPicker,closeAll)
}
function switchCity(target,restore){
 const url=new URL(location.href)
 for(const key of ['scene','gear','city','spot','restore'])url.searchParams.delete(key)
 if(target==='sz'||target==='hk')url.searchParams.set('city',target)
 if(gear)url.searchParams.set('gear',gear+1)
 if(restore){
  try{
   sessionStorage.setItem('suntrail.retake',JSON.stringify(restore))
   url.searchParams.set('restore','1')
  }catch{return notice('浏览器无法暂存跨城机位')}
 }
 save();location.assign(url)
}
function retakePoint(t){
 return {name:t.location,x:t.x,z:t.z,h:t.height,yaw:t.yaw,pitch:t.pitch,focal:t.focal,light:t.light,restore:t}
}
const stampKey='suntrail.pairs.v1.'+region
const stamps=new Set()
try{for(const k of JSON.parse(localStorage.getItem(stampKey)||'[]'))stamps.add(k)}catch{}
const stamped=(b,i)=>stamps.has(b.id+'-'+i)
const count=b=>+stamped(b,0)+stamped(b,1)
function indoor(){
 if(!c.metro||c.flying)return
 const floor=siteAt(c.x,c.z).interior
 if(floor==null||abs(c.y-floor-1.82)>.12)return
 return rooms.find(r=>hypot(c.x-r.x,c.z-r.z)<12)
}
const ferryStops=[1,22,15]
function nearFerry(){
 return hongkong&&ferryStops.some(i=>hypot(c.x-spots[i].x,c.z-spots[i].z)<110)
}
function crossing(){
 const labels=['尖沙咀 · 钟楼','维港 · 渡轮甲板','中环 · 天星码头']
 modal('维港渡轮 · 三段取景','<p class="tip">沿同一束光线拍两岸。选择机位可直接跳转，甲板机位固定，动态模式下可拍到经过的船只。</p>'+ferryStops.map((id,i)=>'<button class="line" data-port="'+id+'"><strong>0'+(i+1)+'　'+labels[i]+'</strong>'+icon('right')+'</button>').join('')+'<button class="line" id="portBriefs">查看城市委托</button>')
 dialog.querySelectorAll('[data-port]').forEach(el=>el.onclick=()=>travel({...spots[el.dataset.port],light:c.light}))
 $('portBriefs').onclick=briefList
}
let trip=null
function tourHere(){
 if(!c.metro||shenzhen)return
 if(trip)return trip.stop
 if(!hongkong){
  if(c.x<41850||c.x>43100||c.z< -25180||c.z> -23740||indoor())return
  if(nearbyBrief(c)?.room&&!c.flying)return
  let best=73,d=Infinity
  for(const p of spots.slice(73,78)){
   const r=hypot(c.x-p.x,c.z-p.z)
   if(r<d){best=p.id;d=r}
  }
  return best
 }
 if(indoor()||hypot(c.x-spots[0].x,c.z-spots[0].z)<53)return
 let best,dist=168
 for(const p of spots.slice(26)){
  const d=hypot(c.x-p.x,c.z-p.z)
  if(d<dist){dist=d;best=p.id}
 }
 if(best!=null)return best
 if(nearFerry())return 33
}
function tourName(id){
 if(trip)return routes[trip.id].name+' · '+floorPct(trip.fraction)+'%'
 if(!hongkong)return id<=74?'城堡烟花与小火车':id===75?'乘坐环园小火车':id===76?'摩天轮与水舞秀':'乘坐海风过山车'
 return id<=28?'城堡烟花与巡游':id<=30?'海洋公园缆车':id<=32?'乘坐昂坪缆车':'维港灯光与夜航'
}
function floorPct(f){return Math.floor(f*100)}
function stopTrip(){
 trip=null;delete c.trip;delete c.bearing;delete c.rideFraction
}
async function board(id,back){
 const r=routes[id],stop=r.stops[+back],p=spots[stop]
 // Start from a loaded station, including the boat mooring.
 if(hypot(c.x-p.x,c.z-p.z)>112||homeSpot.id!==stop){
  await travel(p)
  if(!ready||homeSpot!==p)return
 }
 closeAll();stopMoving()
 paused=false
 trip={id,stop,back,fraction:0}
 const q=rideView(id,0,back)
 Object.assign(c,q,{trip:id,rideFraction:0,bearing:q.yaw,flying:true,focal:r.sea?26:20})
 if(r.sea&&c.env.lamp<.55){
  sky=validSky({minute:1125});syncSky()
 }
 resetFocus();customZoom=false;motionUI();travelUI();update();currentStreet();dirty=true
 notice('拖动看风景，随时可拍。点上方行程按钮可下车。')
}
function rollTrip(dt){
 if(!trip||paused||!dynamic||!motion||waitingRegion(c)||dt<=0)return
 const {id,back}=trip,r=routes[id]
 trip.fraction=min(1,trip.fraction+dt/r.secs)
 c.rideFraction=trip.fraction
 const q=rideView(id,trip.fraction,back)
 if(!hongkong&&id===2){
  const prev=rideView(id,max(0,trip.fraction-dt/r.secs))
  c.pitch=clamp(c.pitch+q.pitch-prev.pitch,-1.45,1.45)
 }
 c.yaw+=q.yaw-c.bearing;c.bearing=q.yaw
 velocityX=(q.x-c.x)/max(.001,dt);velocityZ=(q.z-c.z)/max(.001,dt)
 Object.assign(c,{x:q.x,y:q.y,z:q.z})
 refreshExplore();moved=true;dirty=true;movement=performance.now()
 if(trip.fraction>=1){
  const p=r.stops[+!back]
  travel(spots[p])
 }
}
function tourMenu(id){
 const row=(action,label,tag)=>'<button class="line tourRow" data-tour="'+action+'"><strong>'+label+'</strong><small>'+tag+'</small></button>'
 if(trip){
  const r=routes[trip.id],n=trip.fraction
  modal(r.name+' · '+floorPct(n)+'%', '<p>剩余约 '+Math.ceil(r.secs*(1-n))+' 秒。可以自由转向、变焦和拍照。</p>'+
   row('pause',paused?'继续行程':'暂停取景','保留视角')+row('arrive',!hongkong?'结束乘坐':r.sea?'返回长廊':'直接到站',spots[r.stops[+!trip.back]].name)+(hongkong?row('back','返回起点',spots[trip.stop].name):''))
  all('[data-tour]').forEach(el=>el.onclick=()=>{
   const pick=el.dataset.tour
   if(pick==='pause'){closeAll();$('pauseCity').click()}
   else travel(spots[pick==='back'?trip.stop:r.stops[+!trip.back]])
  })
  return
 }
 if(!hongkong){
  const b=briefs.find(b=>b.id===(id<76?73:id))
  let html='<p>北园有城堡和环园铁路，沿美国大街向南到彩湾。乘坐时可以暂停、转向和拍照。</p>'
  if(dynamic){
   html+=row('sky','城堡烟花慢门','蓝调 · 1 秒')+row('water','湖畔水舞秀','蓝调 · 1 秒')
   for(const i of id===77?[2,1,0]:id===76?[1,2,0]:[0,1,2])html+=row('ride'+i,'乘坐'+routes[i].name,routes[i].secs+' 秒')
  }else html+=row('settings','打开游戏设置','开启动态模式后可乘坐和看演出')
  html+=row('73','日冕城堡','日落')+row('76','彩湾摩天轮','湖畔')+row('78','棕榈步道','进入餐厅')+row('79','霓虹橱窗','进入明信片店')+row('80','双园全景','航拍')
  html+=row('brief',b.title,'组照委托 · '+count(b)+'/2')+row('all','全部城市委托','洛杉矶')
  modal(tourName(id),html)
  all('[data-tour]').forEach(el=>el.onclick=async()=>{
   const k=el.dataset.tour
   if(k.startsWith('ride'))return board(+k.slice(-1),false)
   if(k==='settings')return settings()
   if(k==='brief')return openBrief(b)
   if(k==='all')return briefList()
   if(k!=='sky'&&k!=='water')return travel(spots[+k])
   const castle=k==='sky',p=spots[castle?73:76]
   await travel(p)
   if(!ready||homeSpot!==p)return
   paused=false;motionUI()
   sky=validSky({minute:1125});syncSky()
   beforeRain={mode:c.mode,a:c.a,t:c.t,iso:c.iso,ev:c.ev}
   Object.assign(c,{mode:'S',t:1,iso:100,ev:0,showAt:cityTime-1.37,focal:innerWidth<innerHeight?15:castle?21:29,pitch:castle?.38:.18})
   update();dirty=true;notice('演出开始 · 按快门记录光轨')
  })
  return
 }
 const castle=id<=28,bay=id>=33,route=bay?2:id>=31?1:0
 const r=routes[route],back=!bay&&id===r.stops[1]
 const b=briefs.find(b=>b.id===(castle?26:bay?33:route?31:29))
 const note=castle?'竹篙湾的原创星潮乐园。走过潮汐钟下的拱门，或在花园十字路口等巡游。':bay?'在尖沙咀看两岸灯光，或乘观光船沿维港向东拍摄。':'缆车可双向乘坐。沿途自由转向，按暂停键停在空中取景。'
 let html='<p>'+note+'</p>'
 if(dynamic){
  if(castle||bay)html+=row('show','烟花慢门','蓝调 · 1 秒快门')+'<p>每轮烟花持续 22 秒，间隔 10 秒。选择后立即开演，暂停可定格。</p>'
  if(!castle)html+=row('ride',bay?'登船夜游':'乘缆车去'+spots[r.stops[+!back]].name.split(' · ')[0]+(route?'':back?'海湾站':'山巅站'),r.secs+' 秒')
 }else html+=row('settings','打开游戏设置','启用动态模式后可观看演出和乘坐')
 if(castle)html+=row('27','花车巡游','沿街机位')+row('28','云端花园','航拍全园')+row('26','城堡正面','潮汐钟')
 if(bay)html+=row('ports','维港渡轮','切换机位')
 if(!castle&&!bay)html+=row(''+r.stops[+!back],'切换到对面站台','跳过乘坐')
 html+=row('brief',b.title,'组照委托 · '+count(b)+'/2')+row('all','全部城市委托','香港')
 modal(tourName(id),html)
 all('[data-tour]').forEach(el=>el.onclick=async()=>{
  const k=el.dataset.tour
  if(k==='ride')return board(route,back)
  if(k==='brief')return openBrief(b)
  if(k==='all')return briefList()
  if(k==='ports')return crossing()
  if(k==='settings')return settings()
  if(k!=='show')return travel(spots[+k])
  const p=spots[castle?26:33]
  await travel(p)
  if(!ready||homeSpot!==p)return
  sky=validSky({minute:1125});syncSky()
  beforeRain={mode:c.mode,a:c.a,t:c.t,iso:c.iso,ev:c.ev}
  Object.assign(c,{mode:'S',t:1,iso:100,ev:0,showAt:cityTime-1.37,focal:innerWidth<innerHeight?16:castle?21:27,pitch:castle?.37:.197})
  update();dirty=true;notice('烟花开演 · 按快门收集光轨')
 })
}

function refreshExplore(){
 const b=nearbyBrief(c),r=indoor()
 const id=tourHere()
 const label=id!=null?tourName(id):b?(b.room&&!r?'进入'+b.room.name.split(' · ')[1]:b.title)+' · '+count(b)+'/2':nearFerry()?'维港渡轮 · 选机位':'城市委托'
 if($('explore').textContent!==label)$('explore').textContent=label
}
function openBrief(b){
 const r=b.room,inside=r&&indoor()===r
 const entries=b.steps.map((s,i)=>'<button class="line briefStep" data-step="'+i+'"><strong>'+(stamped(b,i)?'✓ ':i+1+'　')+stepHint(s)+'</strong><span>前往 '+icon('right')+'</span></button>').join('')
 const room=r?'<button class="primary venue" id="venue">'+(inside?'返回'+spots[r.outside].name.split(' · ')[1]:'进入'+r.name.split(' · ')[1])+'</button>':''
 modal(b.title+' · '+count(b)+'/2',room+'<p>拍一组对照照片，两张都满足条件即可集齐。点下方任意一项前往机位。'+(r?'进屋后可沿中间通道走到'+(r.kind==='film'?'店门口':'观景栏杆')+'，也可直接前往窗边。':'第二张要自己拉近焦距。')+'</p>'+entries+'<div class="lighting">'+times.map((t,i)=>'<button data-tone="'+i+'" aria-pressed="'+(presets[i]===sky.minute&&!sky.rate&&!sky.weather)+'">'+t+'</button>').join('')+'</div><button id="moreBriefs" class="line">全部城市委托 '+icon('right')+'</button>')
 if(r)$('venue').onclick=()=>travel(spots[inside?r.outside:r.id])
 all('[data-tone]').forEach(btn=>btn.onclick=()=>{fixedLight(+btn.dataset.tone)})
 all('[data-step]').forEach(btn=>btn.onclick=()=>{
  const s=b.steps[+btn.dataset.step],p=s.spot.room?roomView(r,true):{...s.spot}
  if(!p.room)p.focal=min(32,p.focal)
  if(s.light!=null){p.light=s.light;p.forceLight=true}
  travel(p)
 })
 $('moreBriefs').onclick=briefList
}
function briefList(){
 const n=briefs.filter(b=>count(b)===2).length
 modal(cityName+' · 城市委托 '+n+'/'+briefs.length,'<p>每个地点拍两张。完成进度保存在本浏览器。随时可以自由拍摄。</p>'+briefs.map((b,i)=>'<button class="line briefStep" data-brief="'+i+'"><strong>'+b.title+'<small>'+spots[b.id].name+(b.room?' · 可进入':'')+'</small></strong><span>'+count(b)+'/2 '+icon('right')+'</span></button>').join(''))
 all('[data-brief]').forEach(btn=>btn.onclick=()=>openBrief(briefs[+btn.dataset.brief]))
}
function recordPair(result){
 if(!c.metro||!result.pass)return
 const b=nearbyBrief(c)
 if(!b||count(b)===2)return
 const room=indoor()?.kind
 const hints=b.steps.map(s=>checkShot(c,s,room))
 const i=hints.findIndex((h,j)=>!h&&!stamped(b,j))
 if(i<0){
  const j=stamped(b,0)||room&&!stamped(b,1)?1:0
  result.text+='　'+b.title+' · '+(hints[j]||hints[1-j])
  return
 }
 stamps.add(b.id+'-'+i)
 let saved=true
 try{localStorage.setItem(stampKey,JSON.stringify([...stamps]))}catch{saved=false}
 refreshExplore()
 result.title=b.title+' · '+(count(b)===2?'组照完成':'1/2')
 result.text='已拍到「'+b.steps[i].label+'」。'+(count(b)===2?'两张都已完成，打开相册对比构图。':'下一张，'+stepHint(b.steps[1-i])+'。点上方互动按钮可前往机位。')+(saved?'':' 当前浏览器仅能临时记录进度。')
}
function regionPicker(){
 const tabs='<div class="sceneTabs"><button data-city="metro" aria-pressed="'+(region==='metro')+'">洛杉矶</button><button data-city="sz" aria-pressed="'+shenzhen+'">深圳</button><button data-city="hk" aria-pressed="'+hongkong+'">香港</button><button id="practice">摄影练习</button><button id="bayPractice">白帆海岸</button></div>'
 const lighting='<div class="lighting"><span>光线</span>'+times.map((t,i)=>'<button data-sky="'+i+'" aria-pressed="'+(presets[i]===sky.minute&&!sky.rate&&!sky.weather)+'">'+icon(['sun','sunset','moon'][i])+t+'</button>').join('')+'</div>'
 const first=shenzhen?64:73,previous=shenzhen?60:67
 const ordered=hongkong?[...spots.slice(26),...spots.slice(0,26)]:[...spots.slice(first),...spots.slice(previous,first),...spots.slice(0,previous)]
 const list=ordered.map(p=>'<button class="dest '+(homeSpot.id===p.id?'here':'')+'" aria-label="'+p.name+'" data-real="'+p.id+'"><img loading="lazy" src="./places/'+(hongkong?'hk':shenzhen?'sz':'earth')+p.id+'.jpg?v=19" alt=""><span><small>'+p.en.toUpperCase()+'</small>'+p.name+'</span><em>'+(hongkong&&p.id>=26?['烟花','巡游','航拍','过山车','可乘坐','可乘坐','可乘坐','烟花','可夜游'][p.id-26]:region==='metro'&&p.id>=73?['烟花','街拍','可乘坐','水舞秀','可乘坐','餐厅','商店','航拍','酒店'][p.id-73]:p.room?'可进入':p.h?p.h+' m':'地面')+'</em></button>').join('')
 const filter='<div class="spotFilter"><button type="button" id="toBriefs">委托</button><button type="button" id="mallOnly" aria-pressed="false">商圈</button><input id="findSpot" type="search" enterkeyhint="search" aria-label="搜索取景机位" placeholder="搜机位，如 '+(hongkong?'迪士尼、昂坪、维港':shenzhen?'坪洲、COCO':'迪士尼、LAX')+'"><small id="spotCount" aria-live="polite">'+spots.length+' 个机位</small></div>'
 modal(cityName+' · 1∶1 漫游',tabs+lighting+'<button id="atmosphere" class="line">时间与天气<span>'+caption(c)+(sky.rate?' · 循环':'')+' '+icon('right')+'</span></button>'+'<button id="panCity">'+icon('map')+' 打开大地图 · '+(hongkong?'搜地标、街区、坐标':shenzhen?'搜车站、楼宇、店名':'搜店名、街道或坐标')+'</button>'+(hongkong?'<button id="ferryTrip" class="line">维港渡轮 · 钟楼、甲板、中环码头 '+icon('right')+'</button>':'')+filter+'<div class="destinations">'+list+'</div><p id="emptySpots" hidden>没有匹配的机位，可以在大地图搜街名和坐标。</p><p class="atlasNote">'+(hongkong?'香港采用实地坐标和简化街区，不适合导航。':'')+'机位图为游戏内取景。搜索“室内”可找到开放的场景。点取景画面上方的互动按钮，查看组照委托或返回街区。'+(shenzhen?'地图中虚线为地下轨道，列车为静态模型。':'')+'</p>'+credit)
 dialog.className='atlas earthPicker'
 const input=$('findSpot'),cards=all('[data-real]'),mall=$('mallOnly')
 let onlyMalls=false
 $('atmosphere').onclick=atmosphere
 $('toBriefs').onclick=briefList
 mall.onclick=()=>{
  onlyMalls=!onlyMalls
  mall.setAttribute('aria-pressed',String(onlyMalls))
  input.oninput()
 }
 const clean=s=>s.toLowerCase().replace(/[\s·.-]+/g,'')
 input.oninput=()=>{
  const q=clean(input.value)
  let n=0
  cards.forEach(b=>{
   const p=spots[+b.dataset.real]
   b.hidden=onlyMalls&&!p.mall||!clean(p.name+p.en+p.alias+(p.mall?'商圈商场购物中心mall':'')).includes(q)
   if(!b.hidden)n++
  })
  $('spotCount').textContent=n+' 个机位'
  $('emptySpots').hidden=!!n
 }
 input.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();dialog.querySelector('[data-real]:not([hidden])')?.click()}
 }
 all('[data-city]').forEach(b=>b.onclick=()=>b.dataset.city===region?closeAll():switchCity(b.dataset.city))
 $('practice').onclick=()=>locationMenu(true)
 $('bayPractice').onclick=()=>locationMenu(false)
 $('panCity').onclick=mapNow
 if(hongkong)$('ferryTrip').onclick=crossing
 all('[data-sky]').forEach(b=>b.onclick=()=>{fixedLight(+b.dataset.sky)})
 all('[data-real]').forEach(b=>b.onclick=()=>travel(spots[+b.dataset.real]))
}
async function travel(p,air=!!p.h,initial=false){
 const wasReady=ready
 ready=false;closeAll()
 $('start').hidden=false
 $('loadTitle').textContent=cityName+' · 城市漫游'
 $('loadStage').textContent='正在载入附近的街道与建筑…'
 let ok=false
 try{
  streetIndex().then(()=>{if(ready&&c.metro)currentStreet()}).catch(()=>{})
  ok=await requestFrame(p.x,p.z)
  if(!ok)throw Error('city loading interrupted')
 }catch(error){
  console.warn('Geography unavailable',error)
  if(initial)throw error
  $('start').hidden=true;ready=wasReady
  notice('街区加载失败，请稍后重试');return
 }
 beforeRain=null
 stopTrip();delete c.showAt
 homeSpot=p;homeAir=air
 if(p.room)gear=0
 if(p.id!=null&&!initial){
  // Copying the current link reopens the same preset even after a city switch.
  const url=new URL(location.href)
  url.searchParams.delete('restore');url.searchParams.set('spot',p.id)
  try{history.replaceState(history.state,'',url)}catch{}
 }
 const oldYaw=c.yaw
 let {x,z}=p,yaw=p.yaw??oldYaw
 if(!air&&!p.pinned&&(p.id!=null||p.road)){
  const q=closestStreet(x,z,86)
  if(q){x=q.x;z=q.z;yaw=q.yaw+(cos(q.yaw-yaw)<0?PI:0)}
 }
 task=-1;done=cityDone;lessons=cityLessons;stations=cityNames;place=0
 const focal=p.focal??c.focal
 Object.assign(c,{metro:true,city:true,flying:false,x,z,yaw,pitch:air?(p.h?p.pitch:-.41):min(.14,max(-.1,p.pitch??.03)),focal:(p.id!=null||p.shop||p.rail||p.gate||p.building)&&innerWidth<innerHeight?max(13,round(focal*.66)):focal,light:p.light??c.light,mode:'P',a:5.6,t:500,iso:100,ev:0,oceanSun:false})
 if(p.restore?.env){
  const e=p.restore.env
  sky=validSky({fixed:true,minute:e.minute,weather:skies.indexOf(e.label)})
  skyTime=p.restore.weatherTime||0
 }else if(p.forceLight){
  sky=validSky({minute:presets[p.light]});skyTime=0
 }else if(!sky.fixed&&p.light!=null)sky.minute=presets[p.light]
 syncSky();climateAt=-1
 let landing
 if(!air)landing=land(c)
 if(air||landing==='home')takeOff(c,p.h||86,air?c.pitch:-.41)
 if(region==='metro'&&!c.flying&&p.id===2){
  c.yaw=atan2(-10885.2-c.x,-2406.2-c.z)
  c.pitch=.113;c.focal=innerWidth<innerHeight?24:40
 }
 if((p.room||hongkong&&p.id!=null||region==='metro'&&p.id>=73)&&!air)c.pitch=p.pitch
 if(p.restore){
  const {mode,a,t,iso,ev,pitch}=p.restore
  Object.assign(c,{mode,a,t,iso,ev,pitch})
 }
 moved=true;previousTilt=c.pitch;dirty=true;customZoom=false;clock=0;paused=false
 clearMark();showRegion(true);resetFocus();c.focus=p.restore?.focus??(air?180:35)
 travelUI();currentStreet();drawMini(c);update();save()
 if(!initial){
  // Show the new scene before taking the loading layer away.
  compose(high?1:-1);dirty=false
  ready=wasReady;$('start').hidden=true
  notice(landing==='home'?'附近没有可站立的地面，已切到航拍':landing==='near'?'已落到附近的空地':p.name+' · '+(air?'航拍':'地面'))
 }
}

function locationMenu(city=c.city,map=false){
 if(city&&map){
  modal('洛杉矶地图',template())
  dialog.className='mapPanel'
  $('viewMap').onclick=()=>locationMenu(true)
  unmap=mountMap(c,place,cityDone,(p,air)=>{
   if(p.i==null)return dropPin(p,air)
   if(p.height)return jumpAir(p.air)
   jumpTo(p.i)
  })
  return
 }
 modal('场景与机位',picker({city,c,place,completed:city?cityDone:[],times}))
 dialog.className='atlas'
 const resume=target=>target!==region?switchCity(target):c.metro?regionPicker():travel(homeSpot,homeAir)
 $('walkCity').onclick=()=>resume('metro')
 $('walkSZ').onclick=()=>resume('sz')
 $('walkHK').onclick=()=>resume('hk')
 all('[data-area]').forEach(b=>b.onclick=()=>locationMenu(b.dataset.area==='la'))
 if($('viewMap'))$('viewMap').onclick=()=>locationMenu(true,!map)
 all('[data-air]').forEach(b=>b.onclick=()=>jumpAir(+b.dataset.air))
 function jumpAir(index){
  const v=airViews(city)[index]
  closeAll()
  if(c.metro||c.city!==city)enter(city)
  task=-1;grid=false
  Object.assign(c,{a:5.6,t:500,iso:100,ev:0,mode:'P',light:v.light})
  locate(v.station)
  spot=v.name
  Object.assign(c,{x:v.x,z:v.z,pitch:v.pitch,yaw:v.yaw,focal:innerWidth<innerHeight?max(13,round(v.focal*.64)):v.focal})
  takeOff(c,v.height,v.pitch)
  previousTilt=c.pitch<=-PI/2+.001?-.39:c.pitch
  moved=true;dirty=true;travelUI();update();save()
  notice(v.name+' · 航拍 '+altitude(c).toFixed(0)+' m')
 }
 all('[data-l]').forEach(b=>b.onclick=()=>jumpTo(+b.dataset.l))
 function jumpTo(i){
  const same=!c.metro&&c.city===city,free=task<0&&!c.metro
  closeAll()
  if(!same)enter(city)
  grid=false;c.light=city?locations[i][5]:0
  task=free?-1:city?i:[0,1,2,-1][i]
  if(!same||!free)Object.assign(c,{a:5.6,t:500,iso:100,ev:0,mode:'P'})
  locate(i);save()
  notice((city?'洛杉矶 · ':'')+stations[i]+' · '+times[c.light])
 }
 all('[data-time]').forEach(b=>b.onclick=()=>{c.light=+b.dataset.time;update();dirty=true;closeAll()})
}
// Keep the active lesson and its reset camera stable as the photographer
// moves. The location label and the album record follow the actual camera.
function updateDistrict(){
 if(c.metro)return currentStreet()
 if(!c.city)return
 let nearest=-1,distance=12
 for(let i=0;i<locations.length;i++){
  const d=hypot(c.x-locations[i][0],c.z-locations[i][1])
  if(d<distance){nearest=i;distance=d}
 }
 const name=nearest<0?districtAt(c.x,c.z):stations[nearest]
 if(name!==(spot||stations[place])){spot=name;$('place').textContent=name}
}
function dropPin(p,air){
 const height=c.flying?altitude(c):30
 const {focal,yaw,light}=c
 closeAll()
 if(c.metro||!c.city)enter(true)
 task=-1
 // Store the closest real station as the safe reset point.
 let best=Infinity,near=0
 locations.forEach(([u,v],i)=>{const d=hypot(u-p.x,v-p.z);if(d<best){best=d;near=i}})
 locate(near)
 Object.assign(c,{x:p.x,z:p.z,yaw,focal,light,oceanSun:p.z< -78,pitch:0})
 let result='here'
 if(air){takeOff(c,max(5,height),-.62);previousTilt=c.pitch}
 else result=land(c)
 if(result==='home')return c.metro?notice('下方没有可降落的空地，请飞近陆地'):currentHome()
 spot=districtAt(c.x,c.z);updateDistrict()
 resetFocus();moved=true;dirty=true;travelUI();update();save()
 notice(spot+' · '+(air?'自由航拍':result==='near'?'已移到附近空地':'自由拍摄'))
}
function missionMenu(){
 modal((c.city?'洛杉矶':'白帆海岸')+' · '+done.length+' / '+lessons.length,(task>=0?'<div class="tip"><b class="gold">本关提示　</b>'+lessons[task][2]+'</div>':'')+lessons.map((s,i)=>'<button data-task="'+i+'" class="taskRow '+(i===task?'chosen':'')+'"><b>'+(done.includes(i)?icon('ok'):pad(i+1))+'</b><span>'+s[0]+'<small>'+s[1]+'</small></span>'+icon('right')+'</button>').join('')+'<div class="row"><button class="secondary" data-task="-1">自由拍摄</button><button class="primary" data-task="'+max(0,task)+'">'+(task===-1?'开始练习':'重开本关')+'</button></div>')
 all('[data-task]').forEach(b=>b.onclick=()=>lesson(+b.dataset.task))
}
const speedHelp='<p>高速档逐渐加速，松手即停。地面和飞行共用七档速度，切到直升机或客机档不会自动起飞。</p>'
function help(){
 if(c.metro){
  modal(cityName+' · 漫游指南','<div class="tip">1∶1 指的是水平距离。'+(hongkong?'香港采用公开海岸轮廓和局部高程，街道、建筑、交通和部分山体经过游戏化设计。':'地图采用开放路网、建筑轮廓与地形，街景和立面是模拟的。'+(shenzhen?'':'东侧扩展区与阿纳海姆双园为游戏创作。'))+'黄线显示到标记的直线方向，不提供道路导航。</div><h3>城市委托和室内</h3><p>点顶部下方的互动按钮，或用键位设置里的场景互动键。可进屋、去窗边、切换光线、返回街区。搜索「室内」可直达开放场景。进屋自动切为步行。按提示拍两张照片即可完成一组，系统按位置、方向、光线、焦距和曝光判断。</p><h3>找机位</h3><p>点顶部地点可切换深圳和洛杉矶、选择光线或回到摄影练习。当前城市有 '+spots.length+' 个漫游机位。点左上角小地图，可搜索店名、地标、街道及坐标。试试搜索「'+(hongkong?'维港':shenzhen?'海上世界':'SoFi')+'」，点地面可直接看门面。带招牌的店面按开放地图数据匹配，装饰为模拟。</p><h3>移动和航拍</h3><p>拖动摇杆移动，点移速旁的下拉按钮选档。点「无人机」起飞，用上下箭头升降，点「俯拍」垂直向下看。无人机最高离地 '+regionalCeiling+' 米。降落时会寻找附近空地。</p>'+speedHelp+'<h3>摄影</h3><p>拖动画面取景，点主体对焦。双指或滚轮变焦，焦距覆盖 13–200 mm。建议先用程序自动模式，尝试同一机位不同焦距。点黄色快门拍摄。在相册打开漫游照片，点「回到机位」可恢复位置、取景和曝光参数，再试试不同的光线。</p>'+keyboardGuide()+credit+'<div class="row"><button class="primary" id="realGuide">选择机位</button></div>')
  $('realGuide').onclick=regionPicker;return
 }
 modal('摄影入门指南','<div class="tip">点顶部地点可以切换洛杉矶和白帆海岸，还可以选择光线。洛杉矶是缩比例创作，街道和距离仅供游戏取景。点左上角地图，可搜索机位、拖动地图和双指缩放。蓝点标出当前位置，点空地可自选地面或航拍机位，建筑和水面的地面落点会移到附近空地。点黄色快门，照片里不会出现按钮和辅助线。拍完可以看点评，也能重新取景。</div><h3>取景与走动</h3><p>拖动画面转动镜头，轻点主体对焦。按住左下角「移动」摇杆并推向想去的方向，轻点方向标记可以微调位置。点摇杆上方的移速键循环换档，点旁边的下拉按钮直接选档。</p>'+speedHelp+'<p>点右侧焦距数字可在 13–200 mm 之间按 1 mm 调节，也可以用双指、滚轮或右侧加减键变焦。</p><h3>无人机航拍</h3><p>点「无人机」起飞。摇杆控制平移，按住上、下箭头升降，松开悬停。移速键仍可用。高度以地面或海面为基准，最高 120 米。点「俯拍」垂直向下看，再按一次恢复角度。</p><p>点「降落」落到附近空地。切机位、重置机位会回到地面，移速档位保留。试着从日落大道升到 30 米，俯拍马路上的几何图形。</p><p>短距离拖动可细调构图，长距离拖动可快速转身。打开「微调」可进一步降低灵敏度。</p><p>默认围绕画面中心变焦。先点主体对焦再变焦，镜头会自动转向，尽量保留对焦点的构图位置。只要它还在画面里，走近或后退时对焦距离就会跟着更新。点右下角可回到推荐机位。</p><h3>从自动到手动</h3><p>用 P 档开始。调光圈会进入 A 档，调快门会进入 S 档，另一项由相机搭配。点模式可以切到 M 档，同时控制三项参数。</p><h3>光圈、快门和感光度</h3><p>小 F 值能让背景更虚。快门从 1/60 调到 1/1000 秒，动作更清楚，进光也更少。提高 ISO 会让照片变亮，同时增加噪点。</p><h3>试试三分法</h3><p>打开九宫格，把主要拍摄对象对准一条竖线，让左侧的海面有空间。点任务卡可查看每一关的提示。</p>'+keyboardGuide()+'<div class="row"><button class="primary" id="go">开始取景</button></div>');$('go').onclick=closeAll
}
function settings(){
 let sw=(k,name,v)=>'<button class="line" role="switch" aria-checked="'+v+'" id="'+k+'">'+name+'<span class="switch '+(v?'yes':'')+'"></span></button>'
 const keyboard=desktop.matches?sw('showKeys','按键提示',kb.hints)+'<button class="line" id="editKeys">键位设置<span>修改键位 '+icon('right')+'</span></button>':''
 modal('游戏设置','<div class="panControl"><label for="panRate">转动灵敏度</label><output id="rateValue">'+round(rate*100)+'%</output><input id="panRate" type="range" min="25" max="150" step="5" value="'+round(rate*100)+'"></div>'+keyboard+(c.metro?sw('liveCity','动态模式',dynamic)+'<p class="motionTip">控制三座城市的行人、车流和动态场景。取景时可暂停。时间与天气在顶部地点菜单里调整。</p>':'')+sw('noise','快门音效',sound)+sw('lines','九宫格辅助线',grid)+sw('quality','高清取景',high)+(document.fullscreenEnabled?'<button class="line" id="full">'+(document.fullscreenElement?'退出全屏':'全屏拍摄')+icon('expand')+'</button>':'')+'<button class="line" id="restore">恢复默认相机参数'+icon('reset')+'</button><p>关闭高清取景可减轻设备负担。相册和进度只在当前浏览器内保存。</p>')
 if(desktop.matches){
  $('showKeys').onclick=()=>{
   toggleHints()
   $('showKeys').setAttribute('aria-checked',kb.hints)
   $('showKeys').querySelector('.switch').classList.toggle('yes',kb.hints)
  }
  $('editKeys').onclick=editor.open
 }
 $('panRate').oninput=e=>{rate=Number(e.target.value)/100;$('rateValue').textContent=e.target.value+'%';save()}
 if(c.metro)$('liveCity').onclick=()=>{const riding=!!trip;toggleMotion();if(!riding)settings()}
 $('noise').onclick=()=>{sound=!sound;save();settings();if(sound)clickSound()}
 $('lines').onclick=()=>{grid=!grid;update();settings()}
 $('quality').onclick=()=>{high=!high;save();dirty=true;settings()}
 if($('full'))$('full').onclick=async()=>{closeAll();try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice('当前浏览器未允许全屏')}}
 $('restore').onclick=()=>{beforeRain=null;Object.assign(c,{mode:'P',ev:0,iso:100,a:5.6,t:500,focal:28});fine=false;rate=1;fineUI();save();resetFocus();update();dirty=true;closeAll();notice('已恢复默认取景和程序自动模式')}
}
function judge(){
 let {W,H}=view(),ev=exposure(c)
 function point(x,y,z){let [u,v,d]=project(x,y,z);return {x:u/W,y:v/H,d,in:d>0&&u>.018*W&&v>.018*H&&u<.982*W&&v<.982*H&&pick(u/W,v/H)>d*.8}}
 let light=abs(ev)<1.1,technical=abs(ev)<.55&&c.iso<=800
 let answer=(pass,good,tip)=>({pass,stars:pass?good&&technical?3:2:1,title:pass?(task<0?'照片已收录':'完成 · '+lessons[task][0]):'再试一次',text:tip})
 if(c.city&&task>=0)return gradeCity(c,task,point,answer,focus,ev)
 if(!light&&task!==4)return answer(false,false,ev<0?'照片偏暗。减慢快门或提高 ISO，让曝光表更接近 0。':'高光太亮，细节容易丢失。试着收小光圈或降低 ISO。')
 if(task<0)return answer(true,true,c.iso>=1600?'高 ISO 会增加噪点。试着降低 ISO 再拍一张，看看天空的变化。':c.a<=2.8?'大光圈适合突出近处的主体。试试在同一机位收小光圈，比较远处的细节。':'试着保持相同焦距，走近一点再拍。观察前景和远景之间的大小关系。')
 let [tx,ty,tz]=tower
 if(task===0){
  let top=point(tx,ty+11.1,tz),mid=point(tx,ty+5,tz),base=point(tx,ty+.51,tz)
  if(!top.in||!base.in||!mid.in)return answer(false,false,'灯塔还没完整入镜。缩小焦距或后退几步，给塔顶和塔底都留点空间。')
  let diff=mid.x-2/3
  if(abs(diff)>.071)return answer(false,false,'灯塔有点靠'+(diff<0?'左，向右':'右，向左')+'拖动画面，让它贴近右侧三分线。可以点右上角打开九宫格。')
  return answer(true,abs(diff)<.035,lessons[task][3])
 }
 if(task===1){
  let sail=point(-11.8,2.4,47)
  if(c.focal<50)return answer(false,false,'船帆还可以再大一点。点右侧 ＋ 把焦距调到 50 mm 或更长。')
  if(!point(-11.8,.12,47).in||!point(-11.8,5.3,47).in||!sail.in||!point(-13.6,.58,47).in||!point(-9.86,.58,47).in)return answer(false,false,'黄白帆船没有完整入镜。点「重置机位」，用 50 mm 对准海面上的帆船。')
  if(c.focus<10)return answer(false,false,'焦点还停在近处。轻点白色船帆对焦，再拍一张。')
  return answer(true,abs(sail.x-.5)<.21,lessons[task][3])
 }
 if(task===2){
  if(c.a>2.8)return answer(false,false,'把光圈调到 F2.8、F2 或 F1.4。数字越小，光圈就越大。')
  if(!focus||c.focus>4)return answer(false,false,(focus?'这次对焦在 '+c.focus.toFixed(1)+' 米处。':'')+'点一下画面下方的花或木桩。对焦距离小于 4 米时，再按快门。')
  if(![.2,.5,.8].some(x=>pick(x,.22)>c.focus*1.8))return answer(false,false,'已经对焦到近处了。稍微抬高镜头，把远处的景色也带进画面。')
  return answer(true,c.focus<3.4,lessons[task][3])
 }
 if(task===3){
  if(c.t<1000)return answer(false,false,'当前快门为 '+fmt('t',c.t)+' 秒。把分母调到 1000 或更大，动作会更清晰。')
  if(!visible.length)return answer(false,false,'这次没有拍到海鸥。重置机位，等海鸥进入画面再按快门。')
  if(c.focus<5)return answer(false,false,'焦点停在前景，试着轻点天空重新对焦。')
  return answer(true,visible.length>1,lessons[task][3])
 }
 if(c.light!==1||c.mode!=='M')return answer(false,false,'先在顶部选择日落，再点相机模式选 M 手动曝光。')
 let sun=point(c.x-14.2,c.y+10.4,c.z+100)
 if(!sun.in)return answer(false,false,'太阳在海平线上方。重置机位或向海面转动镜头，把太阳放进画面。')
 if(abs(ev)>.75)return answer(false,false,ev<0?'画面偏暗。试着把快门放慢到 1/60 秒，观察曝光表。':'画面偏亮。把 ISO 降到 100，或用更快的快门。')
 return answer(true,true,lessons[task][3])
}
let audioCtx
function clickSound(){
 if(!sound)return
 try{
  audioCtx??=new (window.AudioContext||window.webkitAudioContext)()
  let ctx=audioCtx;ctx.resume()
  for(let j=0;j<2;j++){
   let len=Math.floor(.074*ctx.sampleRate),b=ctx.createBuffer(1,len,ctx.sampleRate),s=b.getChannelData(0)
   for(let i=0;i<len;i++)s[i]=(Math.random()-.5)*.53*Math.exp(-i/len*(j?6:11))
   let node=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
   node.buffer=b;filter.type='bandpass';filter.frequency.value=j?1300:2600;node.connect(filter);filter.connect(ctx.destination);node.start(ctx.currentTime+.078*j)
  }
 }catch{}
}
function shoot(){
 if(!ready||shooting||dialog.open)return
 mouseLook?.release()
 closeParam();shooting=true;stopMoving();clickSound()
 $('flash').animate([{opacity:0},{opacity:.9,offset:.17},{opacity:0}],{duration:320})
 requestAnimationFrame(()=>{
  try{
   trackFocus()
   const seq=c.metro&&dynamic&&motion?.exposureSequence(c,cityTime,high?110:57,paused)
   let composite
   if(c.metro&&c.env?.rain)c.sheltered=!!indoor()
   if(seq){
    composite=longExposure(c,seq)
    weatherLayer(c,skyTime,true,reduced)
   }else{
    compose(2)
    if(!c.metro)fly(c,clock,!c.city&&task===3,true)
   }
   let result=judge(),p={id:Date.now(),src:capture(composite),...result,info:{...c,weatherTime:skyTime,stack:seq?.length||1,region,height:c.flying?altitude(c):0,location:spot||stations[place]},task}
   if(result.pass&&task>=0&&!done.includes(task)){done.push(task);save();update()}
   recordPair(p);store(p);review(p,true)
  }finally{shooting=false;dirty=true}
 })
}
function review(p,fresh){
 let t=p.info,ex=[(t.location||'白帆海岸').replace(/[<>&]/g,'')+(t.height?' · 航拍 '+t.height.toFixed(1)+' m':''),t.focal+' mm',fmt('a',t.a),fmt('t',t.t)+(t.t===1?'':' s'),'ISO '+t.iso,caption(t)+(t.stack>1?' · 慢门':'')].join('</span><span>')
 let next=fresh&&p.task>=0&&p.pass
 modal(fresh?'拍摄回放':'照片详情','<img class="result" alt="本次拍摄的风景" src="'+p.src+'"><div class="exif"><span>'+ex+'</span></div><div class="review"><h3>'+p.title+'</h3><div class="stars" aria-label="'+p.stars+' 星">'+[1,2,3].map(k=>'<i class="'+(k<=p.stars?'gold':'')+'">'+icon('star')+'</i>').join('')+'</div></div><p>'+p.text+'</p><div class="row">'+(!fresh?'<button class="mini" id="remove" aria-label="删除照片">'+icon('trash')+'</button>':'')+'<a class="secondary" download="Suntrail-'+p.id+'.jpg" href="'+p.src+'">'+icon('save')+'保存照片</a><button class="secondary" id="again">'+(fresh?'继续拍摄':'返回相册')+'</button>'+(fresh&&p.task>=0?'<button class="primary" id="next">'+(next?p.task===lessons.length-1?'自由拍摄':'下一关':'查看提示')+'</button>':'')+'</div>',true)
 if(t.metro&&Number.isFinite(t.x)&&Number.isFinite(t.z)){
  const retake=document.createElement('button')
  retake.id='retake';retake.className='secondary'
  const target=t.region||'metro'
  retake.textContent=(target===region?coordText(t.x,t.z):target==='hk'?'香港':target==='sz'?'深圳':'洛杉矶')+'　回到机位'
  retake.onclick=()=>target===region?travel(retakePoint(t),!!t.flying):switchCity(target,t)
  dialog.querySelector('.exif').after(retake)
 }
 $('again').onclick=fresh?closeAll:album
 if($('next'))$('next').onclick=()=>next?lesson(p.task===lessons.length-1?-1:p.task+1):missionMenu()
 if($('remove'))$('remove').onclick=()=>{
  modal('删除这张照片？','<p>这张照片将从当前浏览器的相册中移除。</p><div class="row"><button class="secondary" id="cancel">取消</button><button class="primary" id="del">删除</button></div>')
  $('cancel').onclick=()=>review(p,false);$('del').onclick=()=>{store(p,true);album()}
 }
}
function album(){
 modal('我的相册 · '+photos.length,'<p>'+(db?'最近 24 张照片保存在当前浏览器。点击照片可查看参数或下载原图。':'本次游玩期间暂存照片，请及时下载。')+'</p>'+(photos.length?'<div class="albumGrid">'+photos.map((p,i)=>'<button data-photo="'+i+'"><img src="'+p.src+'" alt="拍摄作品 '+(photos.length-i)+'">'+p.info.focal+' mm　'+fmt('a',p.info.a)+'　'+fmt('t',p.info.t)+'</button>').join('')+'</div>':'<div class="tip">这里还没有照片。点黄色快门，拍下你的第一张风景吧。</div><div class="row"><button class="primary" id="back">去拍照</button></div>'),true)
 if(photos.length>=2){
  dialog.querySelector('.albumGrid').insertAdjacentHTML('beforebegin','<div class="row"><button id="compare" class="secondary">'+icon('photos')+'对比两张照片</button></div>')
  $('compare').onclick=()=>compare(1,0)
 }
 if($('back'))$('back').onclick=closeAll
 all('[data-photo]').forEach(b=>b.onclick=()=>review(photos[+b.dataset.photo],false))
}
function compare(i,j){
 let a=photos[i],b=photos[j]
 function card(row,idx,side){
  let t=row.info
  let options=photos.map((p,k)=>'<option value="'+k+'" '+(idx===k?'selected':'')+' '+(k===(idx===i?j:i)?'disabled':'')+'>照片 '+(photos.length-k)+' · '+caption(p.info)+'</option>').join('')
  return '<section><select id="pick'+side+'" aria-label="选择照片 '+side+'">'+options+'</select><img alt="对比照片 '+side+'" src="'+row.src+'"><div class="exif"><span>'+t.focal+' mm</span><span>'+fmt('a',t.a)+'</span><span>'+fmt('t',t.t)+'</span><span>ISO '+t.iso+'</span></div></section>'
 }
 let u=a.info,v=b.info
 let note=[]
 if((u.height||0)!==(v.height||0))note.push('比较高低机位的透视。从上方拍摄时，近处的物体遮挡得更少，道路和屋顶的形状更突出。')
 if(u.a!==v.a)note.push('F 值更小的那张，景深通常更浅。比较前景花丛和远处树木的清晰度。')
 if(u.focal!==v.focal)note.push('焦距越长，视角越窄。同一机位下，远处的主体会显得更大。')
 if(u.focus!==v.focus)note.push('两张照片对焦距离不同。看看焦点从近景移向远方时，画面里哪些细节更清晰。')
 if(u.t!==v.t)note.push('快门越快，曝光时间越短。对比飞鸟翅膀的边缘，看有没有拖影。')
 if(u.iso!==v.iso)note.push('ISO 更高的照片，天空和暗部的颗粒更明显。')
 if(u.light!==v.light)note.push('光线变化后，试着比较天空的颜色和阴影中的细节。')
 if(abs(exposure(u)-exposure(v))>.4)note.push('两张的曝光相差约 '+abs(exposure(u)-exposure(v)).toFixed(1)+' 档。注意比较白云和灯塔上的高光。')
 modal('照片对比','<div class="pair">'+card(a,i,'A')+card(b,j,'B')+'</div><div class="tip">'+(note.slice(0,2).join(' ')||'两张的拍摄参数相同。观察主体在画面中的位置、边缘的留白和飞鸟的姿态。')+'</div><div class="row"><button class="secondary" id="back">返回相册</button><button class="primary" id="try">继续拍摄</button></div>',true)
 $('pickA').onchange=e=>compare(+e.target.value,j)
 $('pickB').onchange=e=>compare(i,+e.target.value)
 $('back').onclick=album;$('try').onclick=closeAll
}
function fineUI(){
 $('fine').setAttribute('aria-pressed',fine||keys.has('fine'))
}
function releaseCapture(id,pid){
 if(pid==null)return
 const el=$(id)
 try{if(el.hasPointerCapture(pid))el.releasePointerCapture(pid)}catch{}
}
function capturePointer(el,id){try{el.setPointerCapture(id)}catch{}}
function clearStick(){
 const id=pointer
 pointer=null;joy=[0,0];$('stick').style.transform='none'
 releaseCapture('joystick',id)
}
function clearLift(){
 const id=liftPointer,btn=lift>0?'rise':'lowerDrone'
 liftPointer=null;lift=0;releaseCapture(btn,id);liftUI()
}
function brake(){
 launchTime=velocityX=velocityZ=0
}
function stopMoving(){
 brake()
 // A modal (notably the scene picker) can swallow the previous pointerup.
 // Clear ownership as well as the visual position, then release any captures.
 clearKeyboard();fineUI();clearStick();clearLift()
 clearFieldGesture()
 blockAt=0;inputTime=performance.now()
}
function clearFieldGesture(){
 const ids=[...touches.keys()]
 touches.clear();startDrag=null;pinch=null
 for(const id of ids)releaseCapture('field',id)
}
function liftUI(){
 $('rise').classList.toggle('pressed',lift>0||keys.has('rise'))
 $('lowerDrone').classList.toggle('pressed',lift<0||keys.has('lowerDrone'))
}
function telemetry(){
 if(!c.flying)return
 const h=altitude(c).toFixed(1)+' m',vertical=c.pitch<=-PI/2+.001
 if($('altitude').textContent!==h)$('altitude').textContent=h
 const label=vertical?'复位':'俯拍'
 if($('tiltLabel').textContent!==label){
  $('tiltLabel').textContent=label
  $('nadir').setAttribute('aria-pressed',vertical)
 }
}
function travelUI(){
 const flying=!!c.flying
 $('airControls').hidden=!flying||!!trip
 updateGearHint()
 const {label,kmh}=gears[gear]
 $('gearName').textContent=label
 $('gearRate').textContent=kmh+' km/h'
 $('speed').setAttribute('aria-label','切换移速，当前'+label+' '+kmh+' km/h')
 $('speed').title='下一档 · '+gears[(gear+1)%gears.length].label
 $('drone').setAttribute('aria-pressed',flying)
 $('flightLabel').textContent=trip?'行程':flying?'降落':'无人机'
 $('stick').textContent=flying?'平移':'移动'
 telemetry()
}
function speedPicker(){
 if(!ready||shooting||dialog.open)return
 const choices=gears.map(({label,kmh},i)=>'<button data-gear="'+i+'" aria-pressed="'+(i===gear)+'">'+(hintOn()&&kb.label('gear'+i)?'<kbd>'+kb.label('gear'+i)+'</kbd>':'')+'<span>'+label+'<small><b>'+kmh+'</b> km/h</small></span></button>').join('')
 modal('移动速度','<div class="gearGrid">'+choices+'</div><p>地面和飞行共用这七档。轻推摇杆可慢行，松开即停。直升机和客机档不会自动起飞。</p>')
 dialog.classList.add('gearDialog')
 all('[data-gear]').forEach(b=>b.onclick=()=>shiftGear(+b.dataset.gear))
}
function shiftGear(i){
 if(dialog.open)closeAll()
 if(gear!==i){syncInput();brake()}
 gear=i;travelUI()
 notice(gears[i].label+'档 · '+gears[i].kmh+' km/h')
}
function toggleDrone(){
 if(trip)return tourMenu(trip.stop)
 if(!ready||shooting||dialog.open)return
 closeParam();stopMoving()
 if(c.flying){
  const result=land(c)
  if(result==='home')return c.metro?notice('下方没有可降落的空地，请飞近陆地'):currentHome()
  if(c.city)updateDistrict()
  else if(spot){spot='';update()}
  notice(result==='near'?'已在附近空地降落':'已降落')
 }else{
  takeOff(c);previousTilt=c.pitch
  notice('已起飞 · 点升降按钮'+(hintOn()&&kb.label('rise')&&kb.label('lowerDrone')?'或按 '+kb.label('rise')+' / '+kb.label('lowerDrone'):''))
 }
 resetFocus();travelUI();moved=true;dirty=true
}
function toggleTilt(){
 if(!c.flying)return
 if(c.pitch<=-PI/2+.001)c.pitch=previousTilt
 else{previousTilt=c.pitch;c.pitch=-PI/2}
 resetFocus();telemetry();moved=true;dirty=true
}
function connect(){
 updateKeys()
 desktop.addEventListener?.('change',updateKeys)
 $('keyHints').onclick=toggleHints
 $('speed').onclick=()=>shiftGear((gear+1)%gears.length)
 $('speedSelect').onclick=speedPicker
 $('drone').onclick=toggleDrone;$('nadir').onclick=toggleTilt
 $('fine').onclick=()=>{fine=!fine;fineUI();notice(fine?'微调已开启 · 基础速度的 16%':'已恢复正常转动')}

 $('gridToggle').onclick=()=>{grid=!grid;update()};$('help').onclick=help;$('settings').onclick=settings
 $('mapOpen').onclick=mapNow;$('radar').onclick=mapNow
 $('pauseCity').onclick=()=>{
  if(!c.metro||!dynamic&&!hasWeatherMotion())return
  paused=!paused;motionUI();dirty=true
  notice(paused?'城市已暂停 · 仍可走动和拍照':'城市动态已继续')
 }
 $('explore').onclick=()=>{
  if(!ready||!c.metro||shooting||dialog.open)return
  const id=tourHere()
  if(id!=null)return tourMenu(id)
  const b=nearbyBrief(c)
  if(b?.room&&!indoor())return travel(spots[b.room.id])
  if(b)openBrief(b)
  else if(nearFerry())crossing()
  else briefList()
 }
 $('location').onclick=()=>c.metro?regionPicker():locationMenu();$('mission').onclick=missionMenu;$('shoot').onclick=shoot;$('home').onclick=currentHome;$('album').onclick=album
 all('[data-key]').forEach(b=>b.onclick=()=>control(b.dataset.key))
 $('focal').onclick=()=>control('focal');$('plus').onclick=()=>zoom(1);$('minus').onclick=()=>zoom(-1)
 let field=$('field'),joypad=$('joystick')
 function moveStick(e){
  if(pointer!==e.pointerId)return
  let box=joypad.getBoundingClientRect(),x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2
  let length=hypot(x,y),travel=box.width*.29
  let speed=clamp((length-3)/(travel-3))
  joy=length>3?[speed*x/length,-speed*y/length]:[0,0]
  $('stick').style.transform='translate('+joy[0]*travel+'px,'+(-joy[1]*travel)+'px)'
 }
 joypad.onpointerdown=e=>{
  if(!ready||shooting||dialog.open||e.button!==0)return
  e.preventDefault();closeParam();clearStick()
  syncInput();stickTime=performance.now();pointer=e.pointerId;capturePointer(joypad,pointer);moveStick(e)
 }
 joypad.onpointermove=moveStick
 function releaseStick(e){
  if(e.pointerId!==pointer)return
  if(e.type==='pointerup'&&!shooting&&!dialog.open){
   syncInput()
   const elapsed=(performance.now()-stickTime)/1000
   if(elapsed<.064&&hypot(...joy)>.35)walk(.064-elapsed)
   if(elapsed<.3&&hypot(...joy)<.05)notice('按住摇杆向外拖动，或轻点四周的方向标记')
  }
  clearStick()
 }
 joypad.onpointerup=joypad.onpointercancel=joypad.onlostpointercapture=releaseStick
 function releaseLift(e){
  if(e.pointerId!==liftPointer)return
  if(e.type==='pointerup'&&!shooting&&!dialog.open){
   syncInput()
   const elapsed=(performance.now()-liftTime)/1000
   if(elapsed<.072)walk(.072-elapsed)
  }
  clearLift()
 }
 for(const [id,dir] of [['rise',1],['lowerDrone',-1]]){
  const btn=$(id)
  btn.onpointerdown=e=>{
   if(!c.flying||shooting||dialog.open||e.button!==0)return
   e.preventDefault();closeParam();clearLift()
   syncInput();lift=dir;liftTime=performance.now();liftPointer=e.pointerId
   capturePointer(btn,liftPointer);liftUI()
  }
  btn.onpointerup=btn.onlostpointercapture=btn.onpointercancel=releaseLift
  btn.onclick=e=>{if(!e.detail&&c.flying&&liftPointer==null){lift=dir;walk(.1);clearLift()}}
 }
 function turnView(yaw,pitch){
  c.yaw+=yaw;c.pitch=clamp(c.pitch+pitch,minPitch(c),1.14)
  movement=performance.now();moved=true;dirty=true
 }
 mouseLook=createMouseLook(field,{
  available:()=>desktop.matches&&ready&&!shooting&&!dialog.open&&!document.hidden,
  prepare(){
   closeParam();clearFieldGesture()
   $('game').focus({preventScroll:true})
  },
  changed(on,windowed){
   $('game').classList.toggle('windowLook',windowed)
   $('mouseLook').setAttribute('aria-pressed',on)
   $('lookLabel').textContent=on?'显示光标':'自由视角'
   $('game').classList.toggle('freeLook',on)
   clearFieldGesture()
   if(on){
    const releaseKey=hintOn()&&kb.label('mouseLook')?kb.label('mouseLook'):'Esc'
    notice((windowed?'窗口内转向 · 移出窗口退出':'移动鼠标转向 · 左键中心对焦')+' · '+releaseKey+' 显示光标')
   }else{clearTimeout(noticeTimer);$('notice').hidden=true}
  },
  turn(dx,dy){turnView(...mouseDelta(c,innerWidth,innerHeight,dx,dy,fine||keys.has('fine'),rate))},
  focus(){focusOn(.5,.5)}
 })
 $('mouseLook').onclick=mouseLook.toggle
 field.onpointerdown=e=>{
  if(mouseLook.locked()||mouseLook.active())return
  if(!ready||shooting||dialog.open||e.button!==0)return
  capturePointer(field,e.pointerId)
  touches.set(e.pointerId,[e.clientX,e.clientY])
  if(touches.size===2){let [a,b]=touches.values();pinch=[hypot(a[0]-b[0],a[1]-b[1]),c.focal];startDrag=null;closeParam();return}
  startDrag={x:e.clientX,y:e.clientY,sx:0,sy:0,threshold:e.pointerType==='touch'?3:1,drag:false}
  closeParam()
 }
 field.onpointermove=e=>{
  if(!touches.has(e.pointerId))return
  touches.set(e.pointerId,[e.clientX,e.clientY])
  if(pinch&&touches.size>=2){
   let [a,b]=touches.values(),dist=hypot(a[0]-b[0],a[1]-b[1])
   let v=clamp(round(pinch[1]*dist/max(pinch[0],1)),13,200)
   if(c.focal!==v)setKey('focal',v)
   movement=performance.now();return
  }
  let g=startDrag;if(!g)return
  const x=e.clientX-g.x,y=e.clientY-g.y
  if(!g.drag&&hypot(x,y)<g.threshold)return
  const [yaw,pitch]=panDelta(c,innerWidth,innerHeight,g.sx,g.sy,x-g.sx,y-g.sy,fine||keys.has('fine'),rate)
  g.sx=x;g.sy=y
  turnView(yaw,pitch);g.drag=true
 }
 function finishField(e){
  if(!touches.has(e.pointerId))return
  if(e.type==='pointerup'&&startDrag){
   field.onpointermove(e)
   if(!startDrag.drag)focusOn(e.clientX/innerWidth,e.clientY/innerHeight)
  }
  touches.delete(e.pointerId);if(touches.size<2)pinch=null;startDrag=null
 }
 field.onpointerup=field.onpointercancel=field.onlostpointercapture=finishField
 // Also handle releases outside these elements where pointer capture is unavailable.
 for(const event of ['pointerup','pointercancel']){
  window.addEventListener(event,e=>{releaseStick(e);releaseLift(e);finishField(e)})
 }
 let wheel=0
 field.onwheel=e=>{e.preventDefault();if(performance.now()-wheel>70){zoom(e.deltaY>0?-1:1);wheel=performance.now()}}
 const pressed=new Map()
 function releaseKeys(){pressed.clear();keys.clear()}
 clearKeyboard=releaseKeys
 window.addEventListener('keydown',e=>{
  if(dialog.open&&editor.capture(e))return
  if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.keyCode===229)return
  if(e.key==='Escape'){
   if(!dialog.open)closeAll()
   return
  }
  const target=e.target,slider=target?.type==='range'
  if(target?.isContentEditable||target?.tagName==='TEXTAREA'||target?.tagName==='SELECT'||target?.tagName==='INPUT'&&!slider)return
  if(slider&&/^(Arrow|Home|End|Page)/.test(e.key))return
  const k=kb.owner(keyCode(e))
  if(!k)return
  const speedKey=/^gear[0-6]$/.test(k)
  if(dialog.open){
   if(speedKey&&dialog.classList.contains('gearDialog')){
    e.preventDefault()
    if(!e.repeat)shiftGear(+k.slice(4))
   }else if(k==='mapOpen'&&unmap&&!e.repeat){e.preventDefault();closeAll()}
   return
  }
  if(!ready||shooting)return
  const direction=['forward','back','left','right'].includes(k)
  const vertical=k==='rise'||k==='lowerDrone'
  if(!c.flying&&(vertical||k==='nadir'))return
  e.preventDefault()
  const hold=()=>{pressed.set(e.code||e.key,k);keys.add(k)}
  if(direction||vertical){
   // A held key can re-enter after the dialog closed on a repeat event.
   if(!keys.has(k)){syncInput();hold();liftUI();if(!gears[gear].ramp)walk(.024)}
   else hold()
   return
  }
  if(e.repeat)return
  if(speedKey)return shiftGear(+k.slice(4))
  if(k==='fine'){hold();fineUI();return}
  if(k.startsWith('look')){
   hold();arrowStart=performance.now()
   const step=((fine||keys.has('fine')) ? .3 : 1.5)/projection(innerWidth,innerHeight,c.focal)
   c.yaw+=((k==='lookRight')-(k==='lookLeft'))*step/max(.6,cos(c.pitch))
   c.pitch=clamp(c.pitch+((k==='lookUp')-(k==='lookDown'))*step,minPitch(c),1.14)
   movement=performance.now();moved=true;dirty=true;return
  }
  $(k).click()
 })
 window.addEventListener('keyup',e=>{
  const code=e.code||e.key,k=pressed.get(code)
  if(!k)return
  pressed.delete(code)
  if([...pressed.values()].includes(k))return
  syncInput();keys.delete(k);fineUI();liftUI()
 })
 function suspend(){mouseLook.release();stopMoving()}
 window.addEventListener('pagehide',suspend)
 window.addEventListener('blur',suspend)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
 window.addEventListener('resize',resize)
 $('game').addEventListener('pointerdown',e=>{if(active&&!param.contains(e.target)&&!e.target.closest('[data-key],#zoom,#field'))closeParam()})
}
function syncInput(){
 const now=performance.now()
 // Keep distance proportional to elapsed time during slow street uploads.
 // Limit long stalls and never replay time spent in a dialog or background tab.
 const seconds=clamp((now-inputTime)/1000,0,c.metro&&gears[gear].ramp?1:.25)
 inputTime=now
 if(seconds>0&&ready&&!shooting&&!dialog.open&&!document.hidden)walk(seconds)
}
function walk(dt){
 let a=joy[0]+keys.has('right')-keys.has('left'),b=joy[1]+keys.has('forward')-keys.has('back')
 let dx=keys.has('lookRight')-keys.has('lookLeft'),dy=keys.has('lookUp')-keys.has('lookDown')
 const held=performance.now()-arrowStart
 if(held<210)dx=dy=0
 const vertical=c.flying?clamp(lift+keys.has('rise')-keys.has('lowerDrone'),-1,1):0
 if((!a&&!b)||keys.has('fine'))brake()
 if(!a&&!b&&!dx&&!dy&&!vertical){blockAt=0;return}
 const speed=rate*(fine||keys.has('fine')?30:min(530,58+(held-210)*.62))*min(.25,dt)/projection(innerWidth,innerHeight,c.focal)
 c.yaw+=dx*speed/max(.6,cos(c.pitch));c.pitch=clamp(c.pitch+dy*speed,minPitch(c),1.14)
 if(trip){if(dx||dy){moved=true;dirty=true};return}
 if(a||b||vertical){
  const slow=keys.has('fine'),x=c.x,z=c.z
  const [side,forward]=slow?[a,b]:driveInput(a,b,gear,launchTime,dt)
  if(!slow&&(a||b))launchTime+=dt
  const dist=navigate(c,side,forward,vertical,dt,gear,slow)
  if(dt>0){velocityX=(c.x-x)/dt;velocityZ=(c.z-z)/dt}
  if(dist>0&&(a||b))updateDistrict()
  if(dist<.00001&&dt>0){
   const now=performance.now()
   if(!blockAt)blockAt=now
   if(now-blockAt>320){
    notice(c.metro&&waitingRegion(c)?'前方街区载入中 · 稍后可继续移动':!c.flying?'前方无法通行 · 换个方向或起飞':vertical>0&&altitude(c)>=(c.metro?regionalCeiling:ceiling)-.01?'已达最高飞行高度':vertical<0?'下方有地面或障碍 · 平移或降落':'前方有遮挡或已到边界 · 升高或转向')
    blockAt=now+2800
   }
   if(!dx&&!dy)return
  }else blockAt=0
 }
 moved=true;dirty=true;movement=performance.now()
}
function loop(t){
 const elapsed=clamp((t-last)/1000,0,.5),dt=min(elapsed,.11);last=t
 if(!shooting&&!dialog.open&&ready&&!document.hidden){
  clock+=dt;syncInput()
  if(trip){rollTrip(elapsed);if(!ready){lastCityFrame=t;requestAnimationFrame(loop);return}}
  if(c.metro)followRegion(c,()=>{dirty=true;currentStreet()},()=>notice('街区暂未载入，正在重试'),velocityX,velocityZ)
  let fast=t-movement<142
  if(!fast&&busy)dirty=true
  const active=c.metro&&!paused&&(dynamic&&motion||hasWeatherMotion())
  if(active){
   skyTime+=elapsed;advance(sky,elapsed)
   const cadence=sky.rate?min(.5,sky.rate/24):sky.weather===4||sky.weather===6?.24:1.5
   if(skyTime-climateAt>=cadence||climateAt<0){
    climateAt=skyTime
    const old=c.env
    syncSky()
    if(skyChanged){
     if(old?.clock!==c.env.clock||old?.label!==c.env.label||abs(old.brightness-c.env.brightness)>.001)update()
     dirty=true
    }
   }
  }
  const interval=gpuPreview()?(high?1000/30:50):1000/15
  if(dirty||active&&t-lastCityFrame>=interval-.5){
   // Freeze the exact last displayed instant for pause, autofocus and shutter.
   if(active)cityTime+=min(.25,max(0,t-lastCityFrame)/1000)
   lastCityFrame=t
   if(dirty){
    if(c.metro)drawMini(c)
    telemetry();trackFocus()
   }
   compose(high?1:-1,fast,!dirty)
   if(dirty){focusMark();frameAt=0}
   dirty=false;busy=fast
  }
  if(!active)lastCityFrame=t
  if(!c.metro&&t-frameAt>40){fly(c,clock,!c.city&&task===3);frameAt=t}
 }else{
  lastCityFrame=t
 }
 animation=requestAnimationFrame(loop)
}
async function init(){
 try{
  const textures=load()
  textures.catch(()=>{})
  // Both startup paths update the exposure meter before input is connected.
  $('meter').innerHTML=Array.from({length:19},(_,i)=>'<i data-label="'+(i%3?'':i===0?'−3':i===18?'+3':abs(i/3-3))+'"></i>').join('')+'<b></b>'
  const query=new URLSearchParams(location.search),requested=query.get('scene')
  const chosen=Number(query.get('gear'))-1
  if(Number.isInteger(chosen)&&gears[chosen])gear=chosen
  let fallback=false
  if(requested!=='la'&&requested!=='coast'&&typeof Worker!=='undefined'&&typeof DecompressionStream!=='undefined'){
   const id=Number(query.get('spot'))
   let p=spots[id]||spots[0]
   if(query.has('restore'))try{
    const t=JSON.parse(sessionStorage.getItem('suntrail.retake'))
    sessionStorage.removeItem('suntrail.retake')
    if(t&&(t.region||'metro')===region)p=retakePoint(t)
   }catch{}
   try{await travel(p,!!p.h,true)}catch(e){
    console.warn('City startup failed',e)
    clearRegion();c.metro=false;c.city=undefined;delete c.env;delete c.sheltered;showRegion(false);fallback=true
   }
  }
  $('loadStage').textContent='正在准备天空与街景贴图…'
  await textures
  $('loadStage').textContent='正在绘制取景画面…'
  if(!c.metro){
   enter(requested==='la'?true:requested==='coast'?false:firstCity)
   c.light=c.city?1:0;locate(0)
   if(fallback)notice('大地图暂未载入，可从顶部地点重新进入')
  }
  initPreview(()=>{dirty=true});connect();resize()
  try{openDB()}catch{}
  compose(high?1:-1);if(!c.metro)fly(c,0,false);ready=true;$('start').hidden=true;dirty=false;requestAnimationFrame(loop)
 }catch(e){console.error(e);$('start').innerHTML='<p>相机未能加载，请刷新重试。</p><button class="primary">重新加载</button>';$('start').querySelector('button').onclick=()=>location.reload()}
}
init()
