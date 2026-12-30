import assert from 'node:assert/strict'
import {keyCode,createKeyboard,keyLabel} from '../keyboard.js?v=19'
import {gears} from '../navigation.js?v=19'
import {readFile} from 'node:fs/promises'
const page=await readFile(new URL('../index.html',import.meta.url),'utf8')
let saved=null
global.localStorage={getItem:()=>saved,setItem:(_,s)=>saved=s}
const kb=createKeyboard(gears)
const assigned=Object.values(kb.defaults).filter(Boolean)
assert.equal(assigned.length,new Set(assigned).size)
for(const [id,name,code] of kb.items){
 if(code){
  assert.equal(kb.owner(keyCode({code})),id,name)
  assert.ok(keyLabel(code),name)
 }
 if(!id.startsWith('gear'))assert.ok(page.includes('id="'+id+'"')||page.includes('id="'+id+'Cap"'),name)
}
assert.equal(keyCode({code:'KeyW',key:'z'}),'KeyW')
assert.equal(keyCode({key:'+'}),'Equal')
assert.equal(keyCode({key:'='}),'Equal')
assert.equal(keyCode({code:'ShiftRight'}),'Shift')
assert.equal(keyCode({code:'NumpadAdd'}),'Equal')
assert.equal(keyCode({code:'Numpad7'}),'Digit7')
for(const key of ['Escape','Tab','Enter','Control','Meta','F5','CapsLock'])assert.equal(keyCode({key}),'')
assert.equal(kb.assign('shoot','KeyF').other,'drone')
assert.equal(kb.label('shoot'),'空格')
kb.assign('shoot','KeyF',true)
kb.assign('fine','KeyV')
kb.assign('mapOpen','')
kb.assign('album','KeyM')
kb.assign('gear6','KeyY')
kb.toggle()
const again=createKeyboard(gears)
assert.equal(again.hints,false)
assert.equal(again.owner('KeyF'),'shoot')
assert.equal(again.owner('Space'),'drone')
assert.equal(again.owner('KeyV'),'fine')
assert.equal(again.owner('KeyM'),'album')
assert.equal(again.owner('KeyY'),'gear6')
assert.equal(again.standardGears(),false)
assert.equal(again.label('mapOpen'),'')
assert.equal(again.owner('Shift'),undefined)
again.reset()
assert.deepEqual(createKeyboard(gears).bindings,kb.defaults)
assert.equal(createKeyboard(gears).hints,false)
for(const malformed of ['broken',JSON.stringify({bindings:{forward:'KeyA'}}),JSON.stringify({bindings:{left:'<img>'}})]){
 saved=malformed
 assert.deepEqual(createKeyboard(gears).bindings,kb.defaults)
}
global.localStorage={getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}}
const offline=createKeyboard(gears)
assert.equal(offline.assign('drone','KeyX').saved,false)
assert.equal(offline.owner('KeyX'),'drone')
console.log(assigned.length,'default bindings, reload, disabled storage, bad data and aliases passed')

assert.equal(kb.defaults.mouseLook,'Backquote')
for(const key of ['~','`','～'])assert.equal(keyCode({key}),'Backquote')
assert.equal(keyCode({code:'Backquote',key:'·'}),'Backquote')
const legacy={...kb.defaults,forward:'KeyI',album:'Backquote'}
delete legacy.mouseLook
delete legacy.explore
global.localStorage={getItem:()=>JSON.stringify({bindings:legacy})}
const upgraded=createKeyboard(gears)
assert.equal(upgraded.owner('Backquote'),'album')
assert.equal(upgraded.owner('KeyI'),'forward')
assert.equal(upgraded.label('mouseLook'),'')
assert.equal(upgraded.label('explore'),'')
assert.equal(kb.defaults.explore,'KeyI')
legacy.album=''
assert.equal(createKeyboard(gears).owner('Backquote'),'mouseLook')
console.log('Backquote aliases and migration without overwriting a custom shortcut passed')
