// Local, fictional solar day. The clock is independent of the device timezone.
const {min,max,floor,sin,cos,PI}=Math
const mix=(a,b,t)=>a+(b-a)*t
function step(a,b,x){
 const f=min(1,max(0,(x-a)/(b-a)))
 return f*f*(3-2*f)
}
export const skies=['晴朗','多云','薄雾','小雨','雷雨','雨后','自动变化']
export const presets=[720,1060,1125]
export const hours=[[380,'日出'],[720,'正午'],[1060,'日落'],[1125,'蓝调'],[1320,'深夜']]
export function hhmm(minutes){
 const n=floor(minutes)%1440
 return [floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
}
export function period(n){
 return n<300||n>=1170?'深夜':n<350||n>=1100?'蓝调':n<425?'日出':n>=1010?'日落':'白天'
}
export function validSky(s){
 return {minute:Number.isFinite(s?.minute)?max(0,min(1439,s.minute)):720,weather:Number.isInteger(s?.weather)&&skies[s.weather]?s.weather:0,rate:[4,12,30].includes(s?.rate)?s.rate:0,fixed:!!s?.fixed}
}
export function advance(s,seconds){
 if(s.rate)s.minute=(s.minute+seconds*24/s.rate)%1440
}
// cloud cover, extinction per kilometre, rain, wetness
const types=[[0,0,0,0],[.71,.24,0,0],[.72,4.8,0,.08],[.84,1.68,.49,.76],[1,2.7,1,1],[.21,.42,0,.94]]
const cycle=[0,1,3,4,5,0,2,1]
export function conditions(s,time=0,reduced=false){
 const h=s.minute/60,t=s.weather===6?time/70:0,i=floor(t)%cycle.length
 const k=s.weather===6?cycle[i]:s.weather
 const f=step(.67,1,t%1),a=types[k],b=types[cycle[(i+1)%cycle.length]]
 const [cloud,fog,rain,wet]=a.map((v,j)=>mix(v,b[j],f))
 const arc=PI*(h-6)/12,elev=sin(arc)
 const day=step(.075,.41,elev),night=1-step(-.31,-.155,elev)
 const gold=(1-day)*step(-.14,.03,elev),blue=1-day-gold
 const light=day>.58?0:gold>.48?1:2
 const lamp=gold*.29+blue*.94+night*.06
 const flash=reduced?0:step(.75,.99,rain)*(.5+.5*cos((time-5)*.49))**96
 const sunY=max(-.5,elev*.89),sunX=(h<12?1:-1)*Math.sqrt(max(0,.9831-sunY*sunY))
 const brightness=2**(day*13.9366+gold*10.8778+blue*7.971-night*2.9-cloud*1.24+flash*.7)
 const haze=[193*day+251*gold+142*blue-115*night,223*day+152*gold+93*blue-59*night,240*day+143*gold+160*blue-103*night]
 const drift=cloud&&!reduced?(time*.0025)%1:0
 const key=[s.minute,k,f,flash,drift].join('/')
 return {key,day,gold,blue,night,light,lamp,brightness,cloud,fog:fog*.001,rain,wet,flash,sunY,sunX,haze,drift,label:skies[k],clock:hhmm(s.minute),minute:s.minute}
}
export function reference(c){
 return c.metro&&c.env?c.env.brightness:[15680,1881.6,250.88][c.light]
}
export function caption(c){
 return c.metro&&c.env?hhmm(c.env.minute)+' · '+(skies.includes(c.env.label)?c.env.label:'晴朗'):['晴天','日落','蓝调'][c.light]
}
// Streaks are drawn separately from the city so a stationary camera can
// reuse its depth buffer. Exposure changes the travel distance of each drop.
export function rainfall(g,w,h,c,t,still,hold){
 const rain=c.env?.rain
 if(!rain||c.sheltered)return
 const scale=max(w,h)/1140
 const count=floor(rain*min(1850,1320*min(w,h)/max(w,h)))
 let hash=421
 const rand=()=>((hash=Math.imul(1664525,hash)+1013904223|0)>>>0)/4294967296
 const exposure=hold?.008:still?min(.189,1/c.t):.013
 g.save();g.lineCap='round'
 for(let layer=1;layer<=3;layer++){
  const speed=.6+.52*layer,length=max(1.3,speed*exposure*h)
  g.strokeStyle='rgba(205,229,255,'+((.068+.039*layer)*min(1,.032/exposure)) +')'
  g.lineWidth=scale*(.36+.24*layer);g.beginPath()
  for(let i=0;i<count/layer;i++){
   const v=speed*(.79+.42*rand())
   const y=((rand()+v*t)%1)*(h+length)-length
   const wind=(.055+rain*.104)*cos(c.yaw-.32)
   const x=((rand()-wind*t*v*h/w)%1+1)%1*w
   g.moveTo(x,y);g.lineTo(x-wind*length,y+length)
  }
  g.stroke()
 }
 g.restore()
}
