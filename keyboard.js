// Assign one physical key per action. Shift and the numeric keypad keep their
// original left/right or top-row aliases, including when rebound.
const storageKey='suntrail.keyboard.v1'
const names={Space:'空格',Shift:'Shift',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',
 Equal:'+',Minus:'−',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",Backquote:'~',
 BracketLeft:'[',BracketRight:']',Backslash:'\\',Home:'Home',End:'End',PageUp:'PgUp',PageDown:'PgDn'}
const supported=code=>typeof code==='string'&&(/^(Key[A-Z]|Digit[0-9])$/.test(code)||Object.hasOwn(names,code))
export const keyLabel=code=>names[code]||code?.replace(/^(Key|Digit)/,'')||''
export function keyCode(e){
 if(e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey)return ''
 let code=e.code
 if(/^Shift(Left|Right)$/.test(code))return 'Shift'
 if(/^Numpad[0-9]$/.test(code))return 'Digit'+code.at(-1)
 if(code==='NumpadAdd')return 'Equal'
 if(code==='NumpadSubtract')return 'Minus'
 if(supported(code))return code
 if(/^[a-z]$/i.test(e.key))return 'Key'+e.key.toUpperCase()
 if(/^[0-9]$/.test(e.key))return 'Digit'+e.key
 if(['`','~','～'].includes(e.key))return 'Backquote'
 if(e.key===' ')return 'Space'
 if(e.key==='=')return 'Equal'
 if(supported(e.key))return e.key
 return Object.keys(names).find(k=>names[k]===e.key)||''
}

export function createKeyboard(gears){
 const groups={
  '移动与飞行':[
   ['forward','前进','KeyW'],['back','后退','KeyS'],['left','向左移动','KeyA'],['right','向右移动','KeyD'],
   ['drone','起飞 / 降落','KeyF'],['nadir','俯拍 / 复位','KeyT'],['rise','上升','KeyE'],['lowerDrone','下降','KeyQ'],
   ['fine','按住微调 / 慢行','Shift'],['mouseLook','自由视角 / 显示光标','Backquote']
  ],
  '取景与拍摄':[
   ['lookUp','向上看','ArrowUp'],['lookDown','向下看','ArrowDown'],['lookLeft','向左看','ArrowLeft'],['lookRight','向右看','ArrowRight'],
   ['plus','放大','Equal'],['minus','缩小','Minus'],['shoot','拍摄','Space'],['gridToggle','九宫格','KeyG'],
   ['home','重置机位','KeyR'],['focal','调整焦距'],['mode','拍摄模式'],['aperture','光圈'],['shutter','快门速度'],['iso','感光度'],['ev','曝光补偿']
  ],
  '移速':[
   ...gears.map(({label,kmh},i)=>['gear'+i,label+' · '+kmh+' km/h','Digit'+(i+1)]),
   ['speed','下一档'],['speedSelect','打开移速列表']
  ],
  '界面':[
   ['explore','场景互动 / 城市委托','KeyI'],['mapOpen','城市地图','KeyM'],['help','摄影入门指南','KeyH'],['location','选择拍摄地点'],
   ['album','相册'],['settings','游戏设置'],['keyHints','显示 / 隐藏按键提示']
  ]
 }
 const items=Object.values(groups).flat()
 const labels=Object.fromEntries(items.map(([id,label])=>[id,label]))
 const defaults=Object.fromEntries(items.map(([id,,code])=>[id,code||'']))
 let hints=true,bindings={...defaults}
 // A partial or stale record must not produce competing shortcuts.
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey))
  if(typeof saved?.hints==='boolean')hints=saved.hints
  if(saved?.bindings){
   const next={...defaults},used=new Set()
   // An existing custom binding on the new default key takes precedence.
   if(!Object.hasOwn(saved.bindings,'mouseLook')&&Object.values(saved.bindings).includes('Backquote'))next.mouseLook=''
   if(!Object.hasOwn(saved.bindings,'explore')&&Object.values(saved.bindings).includes('KeyI'))next.explore=''
   for(const id of Object.keys(next)){
    const val=saved.bindings[id]??next[id]
    if(val!==''&&(!supported(val)||used.has(val)))throw Error('Invalid shortcut')
    used.add(val);next[id]=val
   }
   bindings=next
  }
 }catch{}
 function save(){
  try{localStorage.setItem(storageKey,JSON.stringify({hints,bindings}));return true}catch{return false}
 }
 const owner=code=>code&&items.find(([id])=>bindings[id]===code)?.[0]
 const label=id=>keyLabel(bindings[id])
 function assign(id,code,swap=false){
  if(!Object.hasOwn(defaults,id)||code!==''&&!supported(code))throw Error('Unsupported shortcut')
  const other=owner(code)
  if(other&&other!==id){
   if(!swap)return {other}
   bindings[other]=bindings[id]
  }
  bindings[id]=code
  return {saved:save()}
 }
 return {groups,items,labels,defaults,owner,label,assign,
  get hints(){return hints},get bindings(){return bindings},
  toggle(){hints=!hints;return save()},
  reset(){bindings={...defaults};return save()},
  standardGears(){return gears.every((_,i)=>bindings['gear'+i]==='Digit'+(i+1))}
 }
}

// The editor only takes over the keyboard while a keycap is being recorded.
// All menu navigation and dialog closing remain native at other times.
export function keyEditor(kb,$,all,modal,refresh,done){
 const tabs=Object.keys(kb.groups)
 let section=tabs[0],editing='',pending=null,resetting=false
 function cancel(){editing='';pending=null;resetting=false}
 function info(message=''){
  const box=$('bindStatus')
  if(!box)return
  box.classList.toggle('attention',!!editing||resetting)
  if(pending||resetting){
   const other=pending?.other,old=kb.label(editing)
   const action=resetting?'恢复默认':old?'交换键位':'改为分配'
   const question=resetting?'恢复全部默认键位？自定义键位将清除。':
    '「'+kb.label(other)+'」已用于「'+kb.labels[other]+'」。'+(old?'交换后，原功能将改用「'+old+'」。':'继续后，原功能将取消绑定。')
   box.innerHTML='<span>'+question+'</span><button class="secondary" id="cancelBind">取消</button><button class="primary" id="acceptBind">'+action+'</button>'
   $('acceptBind').onclick=()=>{
    if(resetting)finish(kb.reset(),'已恢复默认键位')
    else commit(pending.code,true)
   }
  }else if(editing){
   box.innerHTML='<span>'+(message||'为「'+kb.labels[editing]+'」按下新键。退格清除，Esc 取消。')+'</span><button class="secondary" id="cancelBind">取消</button>'
  }else{
   box.textContent=message||'点选功能后按下一个键，改动会自动保存到本浏览器。'
   return
  }
  $('cancelBind').onclick=()=>render()
 }
 function render(message=''){
  cancel()
  $('bindTabs').innerHTML=tabs.map((title,i)=>'<button data-section="'+i+'" aria-pressed="'+(section===title)+'">'+title+'</button>').join('')
  all('[data-section]').forEach(b=>b.onclick=()=>{section=tabs[+b.dataset.section];render()})
  $('keyRows').innerHTML=kb.groups[section].map(([id,name])=>{
   const changed=kb.bindings[id]!==kb.defaults[id],val=kb.label(id)
   return '<button class="bindRow" data-bind="'+id+'" aria-label="'+name+'，'+(val||'未绑定')+'" aria-pressed="false"><span>'+name+(changed?'<small>默认 '+(keyLabel(kb.defaults[id])||'未绑定')+'</small>':'')+'</span><kbd class="'+(!val?'empty':'')+'">'+(val||'未绑定')+'</kbd></button>'
  }).join('')
  all('[data-bind]').forEach(b=>b.onclick=()=>{
   const id=b.dataset.bind,was=editing
   render()
   if(was===id)return
   editing=id
   const row=all('[data-bind]').find(v=>v.dataset.bind===id)
   row.setAttribute('aria-pressed','true');row.querySelector('kbd').textContent='按键…'
   row.focus({preventScroll:true});info()
  })
  info(message)
 }
 function finish(saved,message){refresh();render(saved?message:message+'，浏览器不允许保存，刷新后失效。')}
 function commit(code,swap=false){
  const result=kb.assign(editing,code,swap)
  if(result.other){pending={other:result.other,code};info();return}
  const val=kb.label(editing)
  finish(result.saved,(swap?'已更新 · ':'')+kb.labels[editing]+(val?'  '+val:'已取消绑定'))
 }
 function open(){
  section=tabs[0]
  modal('键位设置','<div id="bindTabs"></div><div id="bindStatus" role="status" aria-live="polite"></div><div id="keyRows"></div><div class="spread bindFoot"><button id="resetKeys" class="secondary">恢复默认键位</button><button id="keysDone" class="primary">完成</button></div>')
  $('dialog').classList.add('keyDialog')
  $('resetKeys').onclick=()=>{render();resetting=true;info()}
  $('keysDone').onclick=done
  render()
 }
 function capture(e){
  if(!editing&&!resetting)return false
  if(e.key==='Escape'){e.preventDefault();render();return true}
  if(pending||resetting)return true
  if(e.key==='Tab'){render();return true}
  if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing||e.keyCode===229){
   info('请使用单键。Ctrl、Alt 和系统组合键保留给浏览器。');return true
  }
  e.preventDefault()
  if(e.repeat)return true
  if(e.key==='Backspace'||e.key==='Delete'){commit('');return true}
  const code=keyCode(e)
  if(code)commit(code)
  else info('可用字母、数字、方向键、标点、空格或 Shift。Esc 取消。')
  return true
 }
 return {open,cancel,capture}
}
