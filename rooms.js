// One definition drives doorway headings, optional photo briefs and world geometry.
// Positive v points into the room, the window looks along -v.
import {shenzhen,hongkong,coordinates,projectLL} from './earth.js?v=26'
const a=Math.PI/2+.118
export const rooms=hongkong?[
 {id:24,kind:'harbour',name:'尖沙咀 · 维港茶座',en:'Harbour Tea Room',alias:'室内 维多利亚港 維港 天星小轮',outside:0,angle:129*Math.PI/180,...projectLL(22.29381,114.17414),light:1,base:()=>16},
 {id:25,kind:'diner',name:'旺角 · 霓虹冰室',en:'Mong Kok · Tea House',alias:'室内 茶餐厅 冰室 彌敦道 菠萝包',outside:4,angle:Math.PI/2+.14,...projectLL(22.31862,114.17019),light:2,base:()=>12}
]:shenzhen?[
 {id:64,kind:'cafe',name:'福田 · 星环咖啡馆',en:'COCO Park · Sky Café',alias:'购物公园 星河 天台 露台',outside:60,angle:0,x:-14016,z:-9318,light:1,base:H=>H(-14016,-9264)+22.28},
 {id:65,kind:'film',name:'坪洲 · 胶片工坊',en:'Pingzhou · Film Lab',alias:'宝安大仟里 灯笼街 照相馆',outside:63,angle:Math.atan2(.8,.6),x:-32625+31*.8-156*.6,z:-5175-31*.6-156*.8,light:2,base:H=>H(-32694,-5315)+.32}
]:[
 {id:70,kind:'gate',name:'洛杉矶机场 · 观机厅',en:'LAX · Gate Lounge',alias:'国际航站楼 候机室 停机坪 登机口 飞机',outside:68,angle:a,x:-2860+20*Math.cos(a)-29*Math.sin(a),z:-9590+20*Math.sin(a)+29*Math.cos(a),light:1,base:H=>H(-2860,-9590)+18.2},
 {id:71,kind:'soda',name:'阿纳海姆 · 橙花餐厅',en:'Citrus Diner',alias:'迪士尼 Disneyland 餐厅 汉堡 棕榈步道',outside:78,angle:0,x:42380,z:-24467,light:1,base:H=>H(42380,-24467)+.31},
 {id:72,kind:'prints',name:'阿纳海姆 · 明信片店',en:'Vista Prints',alias:'迪士尼 Disneyland 纪念品 商店 冲印',outside:79,angle:Math.PI,x:42260,z:-24413,light:2,base:H=>H(42260,-24413)+.31}
]
export function roomView(r,window=false){
 const v=window?-4.5:2.85,x=r.x+v*Math.sin(r.angle),z=r.z-v*Math.cos(r.angle)
 const [lat,lon]=coordinates(x,z)
 return {id:r.id,room:r.kind,name:r.name,en:r.en,alias:r.alias+' 室内 互动',mall:shenzhen||hongkong||r.id>=71,pinned:true,x,z,lat,lon,yaw:-r.angle+(window&&r.kind==='cafe'?.125:0),pitch:window?(r.kind==='harbour'?.025:r.kind==='film'?.17:r.kind==='cafe'?-.49:-.38):-.066,h:0,focal:window?31:19,light:r.light}
}
