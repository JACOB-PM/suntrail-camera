import {midwayProp} from './sunshow.js?v=26'
import {prop} from './hkshows.js?v=25'
// Small, frame-local mesh. No global random state, city mesh or collision edits.
// Model coordinates: right, up, forward. Each actor is oriented along its path.
const {cos,sin,abs,max,min,PI}=Math
const ice=0xf0f1e9,glass=0x284359,ink=0x202638,red=0xe54938,amber=0xffbf46,chrome=0xb7bec2
const coats=[0xe36341,0x4fc1ae,0xffbd39,0xd04c6d,0x30739c,0xede9dc,0x344761,0x9d85ce,0x698e58]
const skins=[0xa96849,0xf0b088,0xc58761,0xe2a579,0x915537]
const cars=[0xecebe4,0xa8b9c6,0x325586,0xe6e9e5,0x37404e,0x9b3636,0x438684,0xffc355]
export function actorMesh(){
 let verts=new Float32Array(9*8192),cols=new Uint32Array(8192),n=0
 let x,y,z,ux,uz,scale,grade
 function P(a,b,c){
  return [x+scale*(a*uz+c*ux),y+scale*(b+grade*c),z+scale*(c*uz-a*ux)]
 }
 function tri(a,b,c,color){
  if(n===cols.length){
   const v=new Float32Array(2*verts.length),k=new Uint32Array(2*n)
   v.set(verts);k.set(cols);verts=v;cols=k
  }
  let i=n*9
  verts.set(a,i);verts.set(b,i+3);verts.set(c,i+6);cols[n++]=color
 }
 function quad(a,b,c,d,k){tri(a,b,c,k);tri(a,c,d,k)}
 const shade=k=>((k&0xfcfcfc)>>>2)*3
 function rect(u,h,v,w,d){
  return [P(u-w,h,v-d),P(u+w,h,v-d),P(u+w,h,v+d),P(u-w,h,v+d)]
 }
 function form(a,b,k,cap=k){
  const side=k>0xffffff?k:shade(k)
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[i],a[j],b[j],b[i],i===3?side:k)}
  quad(...b,cap)
 }
 function box(u,h,v,w,H,d,k){form(rect(u,h,v,w/2,d/2),rect(u,h+H,v,w/2,d/2),k)}
 function limb(u,h,v,H,V,w,k){form(rect(u,h,v,w,w),rect(u,H,V,w*.82,w*.83),k)}
 function walker(id,phase,close,far){
  const coat=coats[id%9],skin=skins[id%5],pants=[ink,0x3f5e85,0x735648,0x364958][id%4]
  const swing=sin(phase),rise=.035*abs(cos(phase))
  quad(...rect(0,.018,0,.24,.29),0x555762)
  if(far){box(0,.02,0,.32,.79,.24,pants);box(0,.81,0,.45,.63,.3,coat);box(0,1.44,0,.24,.27,.24,skin);return}
  form(rect(0,.77+rise,0,.168,.124),rect(0,1.4+rise,.012,.218,.144),coat)
  box(0,1.394+rise,.044,.237,.27,.24,skin)
  box(0,1.593+rise,.02,.263,.126,.272,ink)
  if(id%4===0)box(0,1.43+rise,-.079,.27,.21,.113,ink)
  if(close&&id%5===0)box(0,1.605+rise,.086,.28,.095,.319,red)
  if(close&&id%3===1)box(0,.935+rise,-.178,.324,.403,.172,id%2?0x985337:ink)
  for(let s of [-1,1]){
   const a=swing*s,lift=max(0,s*cos(phase)),hip=.83+rise,knee=.444+.093*lift
   const step=.284*a,ankle=.102+.139*lift
   limb(s*.095,hip,0,knee,.51*step+.133*lift,.086,pants)
   limb(s*.095,knee,.51*step+.133*lift,ankle,step,.07,pants)
   box(s*.095,ankle-.093,step+.047,.143,.104,.26,id%3?ice:ink)
   const elbow=1.086+rise,hand=.879+rise+.055*a*a
   limb(.23*s,1.37+rise,0,elbow,-.125*a,.073,coat)
   limb(.245*s,elbow,-.125*a,hand,.082-.247*a,.055,skin)
   if(close&&s===1&&id%4===0)box(.29,hand-.322,.082-.247*a,.147,.298,.295,amber)
  }
 }
 function wheel(u,v){
  for(let i=0;i<8;i++){
   const p=(i,r)=>P(u,.34+r*sin(i*PI/4),v+r*cos(i*PI/4))
   tri(p(i,.34),p(i+1,.34),p(i,.0),ink)
   const q=(i,r)=>P(u*1.01,.34+r*sin(i*PI/4),v+r*cos(i*PI/4))
   tri(q(i,.183),q(i+1,.183),q(i,0),chrome)
  }
 }
 function vehicle(id,kind,close,far,hk,night){
  const taxi=kind==='taxi',bus=kind==='bus',color=bus?(hk?0xe7b567:0x298ea0):taxi?(hk?0xd53833:0x58b7cc):cars[id%8]
  const w=bus?2.43:1.86,d=bus?10.4:4.47
  quad(...rect(0,.035,0,w*.53,d*.51),0x343949)
  box(0,.237,0,w,.61,d,color)
  if(bus){
   const top=hk?4.15:3.1
   box(0,.84,0,w,top-.84,d,color)
   for(let h of hk?[1.28,2.86]:[1.54]){
    box(0,h,0,w+.046,.97,d+.06,glass)
    if(!far)for(let s of [-1,1])for(let i=-4;i<=4;i+=2)box(s*1.24,h,i,.066,.99,.077,chrome)
   }
   box(0,top,0,w,.12,d,ice)
   box(0,2.35,d/2+.035,1.19,.21,.04,0x4000000|amber)
  }else{
   const hi=id%4===2?1.56:1.39
   form(rect(0,.85,-.1,.849,1.72),rect(0,hi,-.19,.736,1.06),glass,taxi?chrome:color)
   if(!far){
    box(0,hi,-.18,1.51,.06,2.19,taxi?chrome:color)
    for(let s of [-1,1]){
     limb(.846*s,.86,-.26,hi,-.23,.044,color)
     box(.976*s,.94,1.19,.197,.118,.184,color)
    }
    if(taxi)box(0,hi+.06,0,.61,.198,.26,0x4000000|ice)
   }
  }
  for(let s of [-1,1]){
   for(let end of [-1,1]){
    const u=s*w*.474,v=d*.318*end
    box(u,.061,v,.22,.476,.53,ink)
    if(close)wheel(s*(w*.474+.119),v)
    box(w*.359*s,.52,end*(d/2+.02),.4,.167,.058,(night?0x4000000:0)|(end>0?0xfff0b9:0xfc3824))
   }
  }
  if(close){box(0,.41,d/2+.024,.79,.212,.065,ink);box(0,.47,-d/2-.02,.53,.176,.05,hk?amber:ice)}
 }
 function bird(phase){
  const lift=sin(phase)*.38,bend=sin(phase-.76)*.23
  for(let s of [-1,1]){
   const shoulder=P(.38*s,lift*.53,0)
   tri(P(0,0,-.19),P(0,.03,.23),shoulder,ice)
   tri(P(0,0,-.19),P(.37*s,lift*.53,-.18),shoulder,ice)
   tri(P(.37*s,lift*.53,-.18),P(.793*s,lift*.68+bend,-.22),shoulder,chrome)
  }
  tri(P(0,.03,.27),P(-.092,0,-.31),P(.092,0,-.31),ice)
 }
 function ship(){
  form(rect(0,-.6,0,4,12),rect(0,1.69,0,5.4,15.3),0x13694e)
  for(let i=0;i<2;i++){
   let h=1.69+i*2.22
   box(0,h,0,10,.77,27,ice);box(0,h+.77,0,9.8,1.45,26,glass)
   for(let s of [-1,1])for(let j=-12;j<=12;j+=3)box(4.92*s,h+.77,j,.18,1.48,.19,ice)
   box(0,h+2.16,0,10.6,.18,27,0x256750)
  }
  box(0,6.27,5,5,2.1,5,ice);box(0,7.11,5,5.1,.74,5.13,glass)
  box(0,6.27,-5,1.24,3.52,2.06,ink)
  for(let s of [-1,1])tri(P(4*s,.11,-13),P(9*s,.11,-35),P(8*s,.11,-35),0xb4e0db)
 }
 function plane(id){
  const color=id%2?0x3284aa:red
  const R=(v,r)=>[P(-r,-r,v),P(r,-r,v),P(r,r,v),P(-r,r,v)]
  form(R(-20,.22),R(-11,1.82),ice);form(R(-11,1.82),R(14,1.82),ice);form(R(14,1.82),R(19,.29),ice)
  for(let s of [-1,1]){
   quad(P(0,0,5),P(s*18,.75,-5),P(s*18,.75,-7),P(0,0,-3),chrome)
   tri(P(0,1,-13),P(7*s,1,-19),P(0,1,-18),chrome)
   box(6*s,-2,2,2,2,4,color)
   box(s*17.9,.78,-6,.4,.3,1.35,0x4000000|(s>0?0x48dcaf:red))
  }
  tri(P(0,1,-10),P(0,7,-19),P(0,0,-19),color)
 }
 return {
  reset(){n=0},
  add(a,c){
   x=a.x;y=a.y;z=a.z;ux=a.ux;uz=a.uz;scale=a.scale;grade=a.grade
   if(a.kind==='bird')bird(a.phase)
   else if(a.kind==='person')walker(a.id,a.phase,a.distance<31,a.distance>78)
   else if(a.kind==='ferry')ship()
   else if(a.kind==='plane')plane(a.id)
   else if(['seat','gondola','express','jets'].includes(a.kind))midwayProp(a,{box,P,quad},c)
   else if(['float','cabin','train','laser','spark','rail'].includes(a.kind))prop(a,{box,form,rect,P,quad,tri},c)
   else vehicle(a.id,a.kind,a.distance<44,a.distance>147,a.hk,a.night)
  },
  // Head and tail lamps sweep narrow quads in world space. The normal
  // depth buffer clips these strips against buildings and nearer traffic.
  trail(a,b,wet){
   const bus=a.kind==='bus',w=.359*(bus?2.43:1.86),d=bus?5.23:2.265
   for(const end of [-1,1])for(const s of [-1,1]){
    const Q=(p,h,u=s*w)=>[p.x+u*p.uz+end*d*p.ux,p.y+h+end*d*p.grade,p.z+end*d*p.uz-u*p.ux]
    const col=0x4000000|(end>0?0xffedb1:0xff2718)
    quad(Q(a,.546),Q(a,.682),Q(b,.682),Q(b,.546),col)
    quad(Q(a,.61,s*w-.074),Q(a,.61,s*w+.074),Q(b,.61,s*w+.074),Q(b,.61,s*w-.074),col)
    if(wet>.5)quad(Q(a,.046,s*w-.06),Q(a,.046,s*w+.06),Q(b,.046,s*w+.06),Q(b,.046,s*w-.06),0x4000000|(end>0?0xdbad6b:0xbf3925))
   }
  },
  finish(c){
   if(!n)return null
   return {center:[c.x,c.y,c.z],rad:10000,verts:verts.subarray(0,n*9),cols:cols.subarray(0,n)}
  }
 }
}
