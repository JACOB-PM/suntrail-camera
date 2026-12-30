import {spots} from './spots.js?v=19'
import {shenzhen} from './earth.js?v=14'
import {rooms} from './rooms.js?v=19'
// Each pair is independent. The player can take either picture first.
const sz=[
 [60,'中庭内外','从广场拍星环','咖啡馆露台俯拍',64],
 [63,'灯火与胶片','沿街拍灯笼','从工坊向街外拍',65],
 [5,'电子街的尺度','广角收进街道两侧','长焦截取一段招牌'],
 [1,'春笋剪影','晴天拍深圳湾','日落拉近春笋'],
 [4,'一圈灯火','日落拍整轮','蓝调拍座舱细节'],
 [28,'老街夜色','白天拍街巷','蓝调拉近灯牌'],
 [31,'甲板之上','蓝调拍喷泉','晴天取一段船舷'],
 [29,'蜂巢与机翼','广角拍航站楼','长焦拍屋顶纹理']
]
const la=[
 [68,'出发时刻','拍国际出发层','观机厅拍停机坪',70],
 [0,'楼群的层次','广角拍天际线','日落用长焦叠楼群'],
 [38,'星光与前庭','白天拍剧院','蓝调拍局部'],
 [2,'海上游乐园','广角拍码头','日落拍摩天轮'],
 [59,'橱窗漫步','白天拍街口','蓝调拍精品橱窗'],
 [4,'穹顶余晖','日落拍天文台','晴天拉近穹顶'],
 [63,'霓虹片场','蓝调拍城市大道','晴天截取一段灯带']
]
const light=label=>/蓝调/.test(label)?2:/日落/.test(label)?1:/晴天|白天/.test(label)?0:null
export const briefs=(shenzhen?sz:la).map(([id,title,a,b,inside])=>({
 id,title,room:rooms.find(r=>r.id===inside),
 steps:[a,b].map((label,i)=>({label,light:light(label),spot:spots[i&&inside?inside:id],tele:i&&!inside}))
}))
export function nearbyBrief(c){
 let best,d=Infinity
 for(const b of briefs)for(const {spot:p} of b.steps){
  const r=Math.hypot(c.x-p.x,c.z-p.z)
  if(r<d&&r<=(b.room?.kind==='gate'?740:220)){best=b;d=r}
 }
 return best
}
export function stepHint(s){
 return s.label+' · '+(s.tele?'≥ 50 mm':s.spot.room?'走到窗边':'≤ 35 mm')
}
export function checkShot(c,s,indoor){
 const p=s.spot
 if(s.spot.room){
  if(indoor!==p.room)return '进入'+p.name.split(' · ')[1]+'，穿过中间的走道。'
  const front=(c.x-p.x)*Math.sin(p.yaw)+(c.z-p.z)*Math.cos(p.yaw)
  if(front<6)return '沿中间的走道向前，靠近窗边再拍。'
  if(p.room!=='film'&&c.pitch>-.17)return '把相机往下压，拍进栏杆下方的景物。'
 }else{
  if(indoor||Math.hypot(c.x-p.x,c.z-p.z)>130||!!p.h!==!!c.flying)return '回到「'+p.name+'」附近的推荐机位。'
  if(s.tele?c.focal<50:c.focal>35)return s.tele?'拉到 50 mm 或更长，突出局部。':'拉回 35 mm 或更广，交代周围环境。'
  if(Math.abs(c.pitch-p.pitch)>.43)return '调整俯仰，让镜头朝向地标。'
 }
 if(Math.cos(c.yaw-p.yaw)<.81)return '转向推荐机位的拍摄方向，或重置机位再构图。'
 if(s.light!=null&&c.light!==s.light)return '切换到'+['晴天','日落','蓝调'][s.light]+'再拍。'
 return ''
}
