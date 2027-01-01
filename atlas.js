import {airViews} from './aerial.js?v=14'
import {cityNames,coastNames,locations} from './route.js?v=22'
import {icon} from './icons.js?v=15'
import {namesEN as zone} from './fieldmap.js?v=22'
export function picker({city,c,place,completed,times}){
 const names=city?cityNames:coastNames
 const same=!c.metro&&c.city===city
 const tabs='<div class="sceneTabs"><button data-area="la" aria-pressed="'+city+'">洛杉矶</button><button data-area="bay" aria-pressed="'+(!city)+'">白帆海岸</button>'+(city?'<button id="viewMap">'+icon('map')+'查看地图</button>':'')+'</div>'
 const time='<div class="lighting"><span>当前光线</span>'+times.map((name,i)=>'<button data-time="'+i+'" aria-pressed="'+(i===c.light)+'">'+icon(['sun','sunset','moon'][i])+name+'</button>').join('')+'</div>'
 let tiles=names.map((name,i)=>{
  let m=city?zone[i].toUpperCase():['SHORE','CLIFF','FLOWERS','LIGHTHOUSE'][i]
  return '<button class="dest '+(same&&i===place?'here':'')+'" data-l="'+i+'" aria-label="'+(!city&&!i?'白帆海岸远景':name)+'"><img src="./places/'+(city?'la':'bay')+i+'.jpg?v=14" alt=""><span><small>'+m+'</small>'+name+'</span>'+(completed.includes(i)?'<i>'+icon('ok')+'</i>':'')+'</button>'
 }).join('')
 const view='<div class="destinations '+(city?'':'bay')+'">'+tiles+'</div>'
 const sky='<div class="airViews"><span>'+icon('drone')+'航拍</span>'+airViews(city).map(({name,height},i)=>'<button data-air="'+i+'">'+name+'<small>'+height+' m</small></button>').join('')+'</div>'
 const help=city?locations.length+' 个地面机位共用一张缩比例地图。':'可从空中或地面开始取景。'
 return '<div class="cityLinks"><button id="walkCity">'+icon('map')+' 洛杉矶漫游</button><button id="walkSZ">'+icon('map')+' 深圳漫游</button><button id="walkHK">'+icon('map')+' 香港漫游</button></div>'+tabs+(same?time:'')+'<p class="atlasNote">'+help+' 航拍机位进入自由拍摄。</p>'+sky+view
}
