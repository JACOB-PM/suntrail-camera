// East of the surveyed tiles. One set of metre coordinates for cameras,
// the map, train tracks, carriages and rides. +z is north.
const {sin,cos,PI,atan2,hypot}=Math,T=2*PI
export const anaheim=[
 ['日冕城堡','Anaheim · Sunspire',42630,-24172,0,15,0,26,1,'迪士尼 加州迪士尼 迪士尼乐园 洛杉矶迪士尼 Disneyland Anaheim 烟花'],
 ['美国大街','Main Street',42630,-24318,0,5,0,26,0,'商店 老街'],
 ['环园车站','Sun Line Station',42603,-24459,41,7,0,24,1,'观光小火车 铁路'],
 ['彩湾摩天轮','Lagoon Wheel',42516,-24797,182,12,0,31,2,'水幕 灯光秀 加州冒险乐园'],
 ['海风过山车','Pacific Run',42700,-24829,178,9,0,25,0,'轨道 云霄飞车'],
 ['棕榈步道','Palm Walk',42338,-24440,96,4,0,26,1,'商业街 餐厅 Downtown Disney'],
 ['霓虹橱窗','Postcard Row',42219,-24442,67,3,0,24,2,'商业街 商店'],
 ['双园全景','Twin Parks',41956,-24349,97,-34,485,16,0,'航拍 度假区'],
 ['度假酒店','Citrus Hotel',42169,-24557,210,11,0,22,1,'停车楼 酒店']
]
export const anaRoutes=[
 {name:'环园小火车',secs:100,stops:[75,75]},
 {name:'彩湾摩天轮',secs:62,stops:[76,76]},
 {name:'海风过山车',secs:40,stops:[77,77]}
]
export function track(id,t){
 const a=t*T
 if(id===0)return [42630+310*sin(a),41.23,-24100-315*cos(a)]
 if(id===1)return [42510+43*sin(a),92-43*cos(a),-24980]
 return [42712+133*sin(a),48+42*((1-cos(3*a))*.5)**2+11*sin(2*a)**2,-24952+63*cos(a)]
}
// Sample once on demand. Integrate metres and travel time separately so
// the cars keep their spacing as they climb, crest, then accelerate.
let profile
function sample(values,v){
 const last=values.length-1
 v=((v%values[last])+values[last])%values[last]
 let l=0,r=last
 while(r-l>1){const m=(l+r)>>1;if(values[m]<=v)l=m;else r=m}
 return l+(v-values[l])/(values[r]-values[l])
}
export function ridePhase(id,t,car=0){
 if(id!==2)return t-car*(id===1?1/24:.00365)
 const n=960
 if(!profile){
  const length=[0],time=[0]
  let p=track(2,0)
  for(let i=1;i<=n;i++){
   const q=track(2,i/n),ds=hypot(...q.map((v,k)=>v-p[k]))
   length.push(length[i-1]+ds)
   time.push(time[i-1]+ds/Math.sqrt(81+19.62*(101-(q[1]+p[1])/2)))
   p=q
  }
  profile={length,time}
 }
 const {length,time}=profile,k=sample(time,t*time[n]),i=Math.floor(k)
 const d=length[i]+(length[i+1]-length[i])*(k-i)
 return sample(length,d-car*2.88)/n
}
export function anaView(id,t){
 t=ridePhase(id,t)
 const [x,y,z]=track(id,t),[X,Y,Z]=track(id,t+.001)
 const yaw=id===1?-.35:atan2(X-x,Z-z)-(id===0?.72:0)
 return {x,y:y+(id===1?0:id===0?2.6:1.68),z,yaw,pitch:id===1?-.25:id===0?-.025:atan2(Y-y,hypot(X-x,Z-z))}
}
