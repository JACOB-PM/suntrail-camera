import {studio,pearl,steel,ink,gold} from './architecture.js?v=26'
import {rooms} from './rooms.js?v=26'
import {bush} from './losangeles.js?v=23'
const {PI,sin,cos}=Math
export function interiors(H,dist,local){
 for(const r of rooms){
  const D=dist(r.x,r.z)
  if(D<1300)studio([r.x,r.z,0,r.angle,f=>pavilion(f,r.kind)],()=>r.base(H),D,local)
 }
}
function pavilion(f,kind){
 const {slab,ring,line,beam,text,roof,local,near,close,P}=f
 const soda=kind==='soda',prints=kind==='prints'
 const film=kind==='film',gate=kind==='gate',tea=kind==='harbour'||kind==='diner'
 const timber=0x955336,trim=soda?0xbd4f29:prints?0x246285:kind==='diner'?0xa32533:gate?0x255972:film?0xa02b26:0x215751,accent=gate?0x6cdfff:film?0xff5633:0xffc377
 const cream=0xffe9be,base=gate?0x56677a:film?0x55434a:0xbc8053
 const surface=(u,v,h,w,d,flag)=>{
  roof(local,u,v,h,w,d)
  const b=local.at(-1)
  if(flag==='barrier'){delete b.skyRoof;b.barrier=f.y}
  if(flag==='inside')b.interior=f.y
 }
 function wall(u,v,w,d,h,color){
  slab(u,v,0,w,d,h,color)
  surface(u,v,0,w+.14,d+.14,'barrier')
 }
 slab(0,.5,-.32,15.8,13,.32,base)
 surface(0,.5,0,15.8,13,'inside')
 slab(0,1.55,4.2,16,11.5,.34,trim)
 surface(0,1.55,4.54,16,11.5)
 slab(0,1.55,4.12,15.8,11.45,.08,cream)
 wall(0,6.85,15.8,.3,4.2,trim)
 for(let s of [-1,1]){
  wall(s*7.75,1.7,.28,10.4,4.2,gate?steel:timber)
  wall(s*7.75,-4.72,.18,2.55,1.05,trim)
  wall(s*4.54,-3.5,6.5,.19,.43,trim)
  for(let j of [1.36,4.8,7.67])wall(s*j,-3.5,.17,.23,4.2,ink)
  if(film)wall(s*4.54,-5.87,6.5,.13,.85,trim)
 }
 if(!film){
  wall(0,-5.88,15.6,.16,.15,ink)
  slab(0,-5.88,.97,15.6,.09,.07,steel)
  for(let i=-7;i<=7;i++)slab(i,-5.88,.13,.045,.05,.85,steel)
 }
 slab(0,-3.55,3.62,15.8,.3,.54,trim)
 slab(0,-3.72,3.63,15.8,.05,.055,accent,4)
 if(!near)return
 if(tea){
  f.sign(kind==='harbour'?'維港茶座':'旺角冰室',0,6.61,1.83,.72,gold)
  for(let u of [-5.3,-2.25,2.25,5.3]){
   beam([u,-2.97,4.15],[u,-2.97,3.35],.018,ink)
   ring(u,-2.97,2.7,.25,.25,.71,0xff5433,4,.25,.25,16)
   for(let h of [2.67,3.36])ring(u,-2.97,h,.24,.24,.06,gold,4,.24,.24,12)
   beam([u,-2.97,2.7],[u,-2.97,2.36],.04,0xd23520)
  }
 }
 const title=soda?'CITRUS  DINER':prints?'VISTA  PRINTS':kind==='diner'?'NIGHT   CAFE':tea?'HARBOUR  TEA':gate?'LAX   GATE  19':film?'FILM   LAB':'ORBIT   COFFEE'
 text(title,0,-3.75,3.74,.35,cream,4,PI)
 text(title,0,6.65,2.44,.64,cream,4,PI)
 for(let i=-17;i<=17;i++){
  slab(i*.44,.5,.003,.013,12.94,.006,ink)
  if(!gate&&i%2===0)slab(i*.44,1.6,4.01,.13,10.93,.13,timber)
 }
 for(let i=-3;i<=3;i++)slab(i*2.2,1.2,3.98,.062,8.4,.036,accent,4)
 function planter(u,v){
  ring(u,v,.01,.28,.28,.59,cream,0,.4,.4,12)
  for(let k=0;k<7;k++){
   let a=k*2.4,t=[u+.31*cos(a),v+.31*sin(a),1.06+.57*sin(4*a)**2]
   beam([u,v,.55],t,.023,trim)
   bush(...P(...t),.27,k%2?0x659144:0x356e50)
  }
 }
 for(let s of [-1,1]){
  planter(s*6.92,-2.78);planter(s*6.92,5.97)
  if(!film)planter(s*7.21,-5.26)
 }
 if(gate){
  // Cantilever seats, sign, checkerboard wayfinding and a departure board.
  for(let s of [-1,1])for(let v of [-1.4,2.1,4.7]){
   wall(s*4.09,v,4.7,.59,.44,ink)
   for(let i=0;i<5;i++){
    const u=s*(2.25+i*.92)
    slab(u,v,.42,.83,.64,.12,0x347692)
    slab(u,v+.27,.53,.82,.12,.63,0x285572)
    slab(u,v+.27,1.07,.8,.14,.1,steel)
    slab(u+.42,v,.44,.06,.12,.27,steel);slab(u+.42,v,.7,.06,.53,.06,steel)
   }
  }
  for(let u of [-1.15,1.15])slab(u,-1.45,2.96,.04,.04,1.04,steel)
  slab(0,-1.45,2.74,3.55,.19,.74,ink)
  text('GATE   19',0,-1.34,2.94,.34,gold)
  slab(-5.36,-3.25,1.45,2.52,.22,1.96,ink)
  for(let j=0;j<6;j++){
   slab(-5.36,-3.116,1.59+j*.28,2.2,.02,.023,steel)
   text(['SYD    14','HKG    20','ICN    07','NRT    11','SZX    19','FLIGHTS'][j],-5.36,-3.1,1.64+j*.28,.13,j===4?gold:pearl)
  }
  for(let v=-4;v<6;v++)for(let s of [-1,1])slab(s*.96,v,.018,.07,.77,.01,gold)
 }else if(prints){
  for(let s of [-1,1]){
   for(let i=0;i<3;i++){
    const x=s*(2.7+i*1.66)
    wall(x,1.1,1.6,1.14,.94,trim)
    slab(x,1.1,.94,1.6,1.24,.11,gold)
    for(let j=0;j<4;j++){
     slab(x,1.46-j*.23,1.05,1.54,.14,.29+j*.23,cream)
     for(let k=-1;k<=1;k++){
      const u=x+k*.5,v=1.54-j*.23,h=1.14+j*.23
      slab(u,v,h,.44,.025,.24,[0xee7351,trim,0xe8a447,0x589479][(j+k+1)%4])
      slab(u,v+.019,h+.05,.31,.014,.03,gold,4)
     }
    }
   }
   for(let j=-2;j<=2;j++){
    slab(7.52*s,1.36+j*1.76,1.3,.16,1.57,1.95,ink)
    slab(7.39*s,1.36+j*1.76,1.44,.16,1.34,1.68,j%2?gold:trim)
   }
  }
  text('POSTCARDS',0,6.65,1.55,.42,gold,4,PI)
 }else if(film){
  // Enlarged camera sculpture, backlit negative strips and a darkroom counter.
  wall(-3.52,-2.12,4.24,1.01,.95,ink)
  slab(-3.52,-2.12,.95,4.5,1.11,.08,timber)
  slab(-3.52,-2.12,1.03,2.38,.79,1.41,trim)
  slab(-3.52,-2.12,2.44,1.06,.63,.24,ink)
  for(let j=0;j<4;j++)beam([-3.52,-1.79+j*.14,1.72],[-3.52,-1.64+j*.14,1.72],.62-j*.102,[steel,ink,accent,0x235069][j],j===2?4:0)
  for(let x of [-6,-3,0,3,6]){
   slab(x,6.62,.91,2.47,.04,1.29,ink)
   for(let k=-4;k<=4;k++)for(let h of [.96,2.03])slab(x+k*.24,6.58,h,.12,.05,.11,gold,4)
   slab(x,6.58,1.14,2.23,.04,.81,x<0?trim:0x397b88)
  }
  for(let i=0;i<3;i++){
   wall(5.3,1.26+i*1.38,3.1,.89,.86,ink)
   for(let k=-2;k<=2;k++){
    ring(5.3+k*.56,1.26+i*1.38,.86,.17,.17,.43,k%2?gold:trim,0,.17,.17,12)
    ring(5.3+k*.56,1.26+i*1.38,1.29,.17,.17,.06,ink,0,.17,.17,12)
   }
  }
  for(let s of [-1,1])slab(s*1.27,1.01,.017,.04,9,.01,accent,4)
  slab(-3.52,-1.61,.76,4.2,.03,.046,gold,4)
  slab(-2.68,-1.7,2.14,.43,.04,.16,gold,4)
  slab(3.4,-3.29,2.45,3.78,.07,.77,ink)
  text('FILM  LAB',3.4,-3.23,2.63,.39,accent)
  for(let s of [-1,1])for(let u of [2,4,6]){
   beam([u*s,-4,4],[u*s,-4,3.2],.02,ink)
   ring(u*s,-4,2.68,.24,.24,.61,accent,4,.24,.24,12)
  }
 }else{
  if(soda)for(let s of [-1,1])for(let k=-2;k<=2;k++){
   slab(s*7.52,1.4+k*1.69,1.24,.25,1.55,1.91,k%2?trim:cream)
   ring(s*6.91,1.4+k*1.69,0,.25,.25,.82,ink,0,.16,.16,8)
   ring(s*6.91,1.4+k*1.69,.82,.41,.41,.23,trim,0,.41,.41,12)
  }
  wall(0,5.17,9,.95,1.06,trim)
  slab(0,5.17,1.06,9.2,1.16,.09,timber)
  for(let i=-12;i<=12;i++)slab(i*.35,4.68,.08,.06,.04,.95,gold)
  for(let s of [-1,1])for(let v of [-1.36,2.08]){
   const u=3.35*s
   ring(u,v,0,.27,.27,.79,ink,0,.096,.096,16)
   ring(u,v,.79,.92,.92,.087,timber,0,.92,.92,24)
   surface(u,v,0,1.48,1.48,'barrier')
   for(let k of [-1,1]){
    const x=u+k*1.24
    wall(x,v,.57,.62,.46,trim)
    slab(x+k*.25,v,.46,.09,.62,.52,trim)
    if(close){
     const t=u+k*.49
     ring(t,v,.88,.149,.149,.02,pearl,0,.149,.149,16)
     ring(t,v,.9,.079,.079,.14,cream,0,.113,.113,16)
     ring(t,v,1.04,.091,.091,.008,0x432617,0,.091,.091,16)
     line(a=>P(t+.1+.061*sin(a*PI),v,.97+.05*cos(a*PI)),8,.014,cream)
    }
   }
   beam([u,v,4],[u,v,2.76],.019,ink)
   ring(u,v,2.43,.46,.46,.39,trim,0,.1,.1,24)
   ring(u,v,2.39,.42,.42,.05,gold,4,.42,.42,24)
   ring(u,v,.88,.11,.11,.29,cream,0,.073,.073,10)
   for(let i=-1;i<=1;i++){
    beam([u,v,1.13],[u+i*.1,v,1.42-i*.08],.01,trim)
    bush(...P(u+i*.1,v,1.42-i*.08),.088,i===0?gold:0xf48755)
   }
  }
 }
}
