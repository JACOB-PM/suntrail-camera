import {avenues,streets,wet,streetHeight,footprints,recordPlot} from './layout.js?v=12'
import {districts} from './districts.js?v=12'
// A compact, continuous, walkable interpretation of greater Los Angeles.
// The ocean lies to -Z, the hills to -X, the city core to +Z.
import {quad,face,finish,rand,blend,tint,unit,add,sub,cross,mul,clamp,value} from './engine.js?v=12'
const {PI,sin,cos,hypot,abs,min,max,sqrt,floor,exp}=Math,T=PI*2
const R=(a,b)=>a+rand()*(b-a),one=a=>a[floor(rand()*a.length)]
const ink=0x203044,cream=0xffedce,neon=0xff385d,warm=0xffce64,mint=0x20e8db,metal=0x84959a
const tiles=[0xf5ae7d,0xd79288,0xffdf9e,0xfff3d8,0x83cbcb,0xd1c6b4,0xecaa87]
const glazes=[0x4a768d,0x639eb0,0x438695,0x395579,0x32516a,0x9cb4bd,0x708598]
const auto=[0x20bfc0,0xf74938,0xfbc64e,0xf8eee0,0x307cc4,0xcf484e,0xed818b,0x414e66]
const sides=[-1,1],Y=2,black=0x191f2c
const obstacles=[]
function block(x,z,w,d){recordPlot(x,z,w,d);obstacles.push([x-w*.5-.27,x+w*.5+.27,z-d*.5-.27,z+d*.5+.27])}
export {box,bar,pole,oval,label,palm,bush,rect}
function rect(x,y,z,w,d,col,m=0){
 let a=x-w/2,b=a+w,c=z-d/2,e=c+d
 quad([a,y,c],[a,y,e],[b,y,e],[b,y,c],col,m)
}
function box(x,y,z,w,h,d,col,m=0){
 const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2]
 const v=[0,h,0],A=add(a,v),B=add(b,v),C=add(c,v),E=add(e,v),k=m===4
 quad(a,b,B,A,col,m);quad(b,c,C,B,k?col:blend(tint(col,.58),0x433e68,.17),m)
 quad(c,e,E,C,k?col:tint(col,.72),m);quad(e,a,A,E,k?col:tint(col,1.12),m)
 quad(A,B,C,E,tint(col,1.17),k?4:0)
}
function bar(a,b,r,col,n=5,rb=r,m=0){
 const d=unit(sub(b,a)),u=unit(cross(d,abs(d[1])>.94?[0,0,1]:[0,1,0])),v=cross(d,u)
 const vec=i=>add(mul(u,sin(i*T/n)),mul(v,cos(i*T/n)))
 let q=vec(0)
 for(let i=1;i<=n;i++){
  let w=vec(i),p=add(b,mul(w,rb)),s=add(b,mul(q,rb))
  quad(add(a,mul(q,r)),add(a,mul(w,r)),p,s,m===4?col:tint(col,.82-.16*(q[0]+w[0])+.10*(q[1]+w[1])-.04*q[2]),m)
  if(rb>0)face(s,p,b,tint(col,1.08),m===4?4:0)
  q=w
 }
}
const pole=(x,y,z,r,h,color,n=7,rb=r,m=0)=>bar([x,y,z],[x,y+h,z],r,color,n,rb,m)
function oval(x,y,z,w,h,d,col,n=7){
 let pt=(a,b)=>[x+w*cos(a)*cos(b),y+h*sin(b),z+d*sin(a)*cos(b)]
 for(let j=-2;j<2;j++){
  let b=j*PI/4,c=b+PI/4
  for(let i=0;i<n;i++){
   let a=T*i/n,f=a+T/n
   quad(pt(a,b),pt(a,c),pt(f,c),pt(f,b),tint(col,.84-.17*cos(a)+sin(b)*.18))
  }
 }
}
function bush(x,y,z,r,c=0x609547){
 let top=[x,y+r,z],old
 for(let j=0;j<=7;j++){
  let a=T*j/7,p=[x+cos(a)*r,y+R(.18,.55)*r,z+sin(a)*r*.84]
  if(j){
   face(old,p,top,tint(c,R(.86,1.24)))
   quad(old,p,[p[0],y-.2,p[2]],[old[0],y-.2,old[2]],tint(c,R(.55,.86)))
  }
  old=p
 }
}
function streak(x,y,z,X,Z,w,color){
 const L=hypot(X-x,Z-z)||1,a=(Z-z)*w*.5/L,b=(x-X)*w*.5/L
 quad([x+a,y,z+b],[x-a,y,z-b],[X-a,y,Z-b],[X+a,y,Z+b],color)
}
// Stroke outlines for scene signage. Coordinates run from the lower left.
const letters={
 '3':'04 34 43 32 12|32 41 30 00','4':'34 30|34 01 41','5':'44 04 02 32 41 30 00','7':'04 44 20','8':'10 01 12 32 43 34 14 03 12|32 41 30 10','9':'42 12 03 14 34 43 41 30 10','-':'02 42','&':'40 03 14 24 33 02 01 10 20 42',"'":'24 13','.':'10 20',

 A:'00 24 40|12 32',B:'00 04 34 43 32 02|32 41 30 00',C:'43 34 14 03 01 10 30 41',D:'00 04 34 43 41 30 00',E:'44 04 00 40|02 32',F:'44 04 00|02 32',G:'43 34 14 03 01 10 40 42 22',H:'00 04|40 44|02 42',I:'04 44|24 20|00 40',J:'04 44 41 30 10 01',K:'00 04|02 44|02 40',L:'04 00 40',M:'00 04 22 44 40',N:'00 04 40 44',O:'10 01 03 14 34 43 41 30 10',P:'00 04 34 43 32 02',Q:'10 01 03 14 34 43 41 30 10|22 40',R:'00 04 34 43 32 02|22 40',S:'43 34 14 03 12 32 41 30 10 01',T:'04 44|24 20',U:'04 01 10 30 41 44',V:'04 20 44',W:'04 10 22 30 44',X:'04 40|00 44',Y:'04 22 44|22 20',Z:'04 44 00 40','6':'44 14 03 01 10 30 41 32 02','1':'13 24 20|00 40','2':'03 14 34 43 32 00 40','0':'10 01 03 14 34 43 41 30 10'}
function label(str,x,y,z,h,col,angle=0,material=4,weight=.134,width=.69){
 const ux=cos(angle),uz=sin(angle),s=h*(width+.26),origin=(str.length-1)*s*.5
 for(let i=0;i<str.length;i++){
  const letter=letters[str[i]]
  if(!letter)continue
  const base=s*i-origin,pt=(a,b)=>[x+ux*(base+a*h),y+b*h,z+uz*(base+a*h)]
  for(const curve of letter.split('|')){
   let prev
   for(const p of curve.split(' ')){
    const a=(+p[0]/4-.5)*width,b=+p[1]/4
    if(prev){
     const [u,v]=prev,L=hypot(a-u,b-v),k=weight*.5/L,du=(a-u)*k,dv=(b-v)*k
     quad(pt(u-du-dv,v-dv+du),pt(u-du+dv,v-dv-du),pt(a+du+dv,b+dv-du),pt(a+du-dv,b+dv+du),col,material)
    }
    prev=[a,b]
   }
  }
 }
}
function palm(x,z,h,y=Y,detailed=false,lean=R(-.7,.7),shade=false){
 const X=x+lean,Z=z+R(-.5,.5),H=y+h,s=min(1.22,h*.112)
 const trunk=one([0x88664c,0x735447,0x80634f]),root=[x,y-.09,z],bud=[X,H,Z]
 bar(root,bud,.216*s,trunk,7,.122*s)
 if(detailed){
  for(let t=.03;t<1;t+=.044){
   const p=add(root,mul(sub(bud,root),t))
   bar(p,add(p,[0,.056,0]),(.26-t*.1)*s,tint(trunk,.7),6,(.22-t*.094)*s)
  }
  block(x,z,.27,.27)
 }
 bar([X,H-1.22*s,Z],bud,.36*s,0x694632,8,.51*s)
 const n=detailed?19:11
 for(let i=0;i<n;i++){
  const a=2.4*i+h,r=s*R(2.08,3.48),rise=(i/n)*2.5-1.52,side=[cos(a),0,-sin(a)]
  let col=one([0x296548,0x317c52,0x39764b,0x568b4b,0x608d3b,0x327056])
  if(i<3)col=0x675a35
  const leaf=(t,w=0,lift=0)=>{
   let dist=r*t*(1-.33*max(0,rise-.2))
   return [X+sin(a)*dist+side[0]*w,H+s*(rise*t+1.04*sin(t*2.81)+.81*t*t*(rise-.64))+lift,Z+cos(a)*dist+side[2]*w]
  }
  if(detailed){
   const steps=9
   for(let j=0;j<steps;j++){
    let u=j/steps,v=(j+1)/steps,b=s*(.08+.42*sin(u*PI)**.72)
    for(const dir of sides){
     let tip=leaf(u+.088,dir*b,-b*.55),end=leaf(v+.05,dir*b*.89,-b*.81)
     quad(leaf(u),leaf(v),end,tip,tint(col,dir<0?.85:1.07))
     face(leaf(u),leaf(u+.057,dir*b*1.36,-b*.77),tip,tint(col,dir<0?1.03:1.22))
    }
   }
  }else{
   for(const dir of sides){
    const edge=leaf(.5,dir*s*.54,-.33*s)
    face(bud,leaf(.47),edge,col);face(leaf(.47),leaf(1),edge,tint(col,.74))
   }
  }
 }
 if(shade){
  let tx=x+4.8, tz=z-3.2
  streak(x,y+.023,z,tx,tz,.29,0x464351)
  for(let k=0;k<12;k++){
   let a=k*2.4
   face([tx,y+.024,tz],[tx+cos(a)*3.3,y+.024,tz+sin(a)*1.9],[tx+cos(a+.63)*1.7,y+.024,tz+sin(a+.63)*.9],0x454354)
  }
 }
}
function car(x,z,c,dir=1,hero=false){
 let y=Y+.045
 const pt=(a,b,d)=>[x+a*dir,y+b,z+d*dir]
 const B=(a,b,d,w,h,l,k,m=0)=>box(...pt(a,b,d),w,h,l,k,m)
 const beam=(a,b,r,k)=>bar(pt(...a),pt(...b),r,k,5)
 const chrome=0xd2e4e6
 rect(x,Y+.035,z+.05,2.24,4.98,0x333143)
 B(0,.18,.05,1.85,.29,4.62,tint(c,.69));B(0,.4,0,1.98,.46,4.79,c)
 B(0,.83,-1.54,1.87,.11,1.68,c);B(0,.83,1.77,1.92,.14,1.17,c)
 B(0,.855,.22,1.69,.055,1.94,black)
 for(let d of sides){
  B(.914*d,.84,0,.13,.13,4.74,c)
  B(.997*d,.575,0,.025,.044,4.29,chrome)
  B(.965*d,.76,.63,.093,.057,.28,chrome)
  B(.47*d,.895,.59,.694,.36,.29,0xe6b382)
  for(let q of sides){
   const a=pt(d*.81,.332,1.49*q),b=pt(d*1.018,.332,1.49*q)
   bar(a,b,.356,black,hero?16:8)
   bar(b,pt(d*1.038,.332,1.49*q),.231,chrome,hero?16:8)
   if(hero)bar(pt(d*1.04,.332,1.49*q),pt(d*1.061,.332,1.49*q),.125,metal,14)
  }
  B(0,.32,d*2.39,2.04,.154,.14,chrome)
  B(d*.746,.61,2.413,.38,.15,.032,0xf42a2a,4)
  for(let a of [.61,.833]){
   bar(pt(d*a,.71,-2.396),pt(d*a,.71,-2.435),.113,chrome,10)
   bar(pt(d*a,.71,-2.436),pt(d*a,.71,-2.449),.085,0xffebaf,10,.085,4)
  }
  beam([d*.9,.9,-.76],[d*.835,1.47,-.343],.045,chrome)
  if(hero){
   beam([d*.91,.91,-.65],[d*1.11,1.06,-.6],.035,chrome)
   B(d*1.14,1.032,-.61,.22,.11,.13,c)
   beam([d*.91,.95,.9],[d*.92,1.09,2.24],.061,chrome)
  }
 }
 quad(pt(-.9,.9,-.77),pt(.9,.9,-.77),pt(.835,1.47,-.343),pt(-.835,1.47,-.343),0x284154)
 face(pt(-.855,.934,-.76),pt(.78,1.452,-.37),pt(-.81,1.452,-.37),0x5892a3)
 B(0,1.454,-.35,1.78,.065,.08,chrome)
 if(!hero){B(0,.97,.515,1.61,.49,1.63,0x293c51);B(0,1.45,.491,1.73,.09,1.78,c)}
 B(0,.495,-2.41,1.021,.329,.037,ink)
 for(let i=0;i<4;i++)B(0,.51+i*.09,-2.437,1.05,.024,.023,chrome)
 B(0,.249,-2.469,.392,.181,.015,cream)
 if(hero)label('LA',x,.354+Y,z-2.487,.102,ink,0,0)
 block(x,z,1.9,4.82)
}
function building(x,z,w,h,d,c,m=6,detail=false){
 block(x,z,w,d)
 box(x,Y,z,w,h,d,c,m)
 box(x,Y+h,z,w+.28,.34,d+.28,tint(c,1.23))
 if(detail){
  box(x,Y+h+.3,z,w*.44,1.4,d*.31,0x9d9692)
  box(x,Y,z,w+.16,2.87,d+.16,ink,5)
  for(let i of sides)for(let j of sides)box(x+i*w*.5,Y,z+j*d*.5,.44,h+.37,.44,tint(c,1.32))
  box(x,Y+2.86,z,w+.61,.35,d+.61,tint(c,1.11))
  if(h>27)for(let a=10;a<h-1;a+=10)box(x,Y+a,z,w+.09,.24,d+.09,tint(c,.64))
 }
}
function downtown(){
 // Stepped cylindrical crown of the library tower.
 let x=10,z=175
 block(x,z,14,14)
 for(let [base,r,h,c] of [[2,9.3,26,0x85a5b8],[28,8.35,20,0x91abbb],[48,7.5,13.7,0x8aa5ad],[61.7,6.3,6,0xb7cdd3],[67.7,5.4,5,0x90adbd]]){
  pole(x,base,z,r,h,c,24,r,5)
  pole(x,base+h-.46,z,r+.16,.51,cream,24)
  for(let i=0;i<16;i++){
   let a=i*T/16
   pole(x+r*.996*sin(a),base,z+r*.996*cos(a),.28,h,0xd8d3c7,4)
  }
 }
 pole(x,72.8,z,5.4,.5,warm,24,5.4,4)
 pole(x,73.3,z,4.4,.76,cream,24)
 // Tapered sail, spire, and illuminated glass strip.
 x=-14;z=192
 building(x,z,15,57,12,0x55798e,7,true)
 for(let j=0;j<8;j++){
  box(x-3.1+j*.43,59+j*1.52,z,8.8-.78*j,1.55,11.3,0x69a4b4,5)
  box(x-3.1+j*.43,60.41+j*1.52,z,9-.78*j,.15,11.49,mint,4)
 }
 box(x+1.66,Y,z-6.2,.55,69,.24,mint,4);pole(x+1.7,69,z-5.9,.27,12,cream,6,.046)
 pole(x+1.7,81,z-5.9,.13,.52,neon,6,.085,4)
 const shapes=[[-35,179,13,45,14],[-26,153,11,34,13],[-14,143,10,27,12],[22,144,13,41,14],[44,161,14,53,16],[31,184,9,37,13],[-52,149,14,27,17],[106,144,12,36,16],[51,205,14,44,15],[4,209,14,45,11],[-44,212,12,42,14]]
 for(let [x,z,w,h,d] of shapes){
  building(x,z,w,h,d,one(glazes),one([5,7]),true)
  if(h>36){box(x,Y+h+.4,z,w*.7,3.4,d*.73,one(glazes),5);box(x,Y+h+3.8,z,w*.71,.19,d*.75,warm,4)}
 }
 for(let i=0;i<64;i++){
  let x=R(-270,274),z=R(237,300)
  building(x,z,R(7,14),R(9,38),R(7,15),one(glazes),one([5,6,7]))
 }
 // Street canyons, traffic lanes, curbs and crosswalks.
 rect(0,Y-.028,96,535,358,0xd0b7a1,1)
 for(let x of avenues){
  rect(x,Y-.013,68,14,294,0x4d5260,1)
  for(let z=-74;z<216;z+=6)for(let d of sides)rect(x+3.33*d,Y+.016,z,.105,3.2,cream)
  for(let d of sides)rect(x+d*.117,Y+.01,68,.108,293,0xffbb44)
 }
 for(let z of streets){
  rect(0,Y+.018,z,443,10,0x505565,1)
  for(let x=-215;x<220;x+=5)rect(x,Y+.019,z,2.54,.11,warm)
  for(let q of [-48,0,41,91]){
   for(let a of sides)for(let i=0;i<12;i++)rect(q+i*1.11-6.1,Y+.026,z+6.3*a,.61,1.92,cream)
  }
 }
 for(let x of [-180,-126,-73,-24,21,66,117,166,213]){
  for(let z of [-49,-6,39,80,114,145,180]){
   if((x>100&&z===-49)||(x< -48&&z>39)||(x< -74&&z===39)||(abs(x)<78&&z>=145)||(abs(x)<30&&z===-6)||(x===-73&&z===-49)||(x===66&&z===-49)||
      (x===-73&&z===-6)||(x===-24&&z===80)||(x>=66&&z===80)||(x===117&&(z===39||z===180||z===145))||(x===-126&&z<=-6))continue
   const tall=z>=114
   for(let a of sides){
    const w=R(8,12),h=tall?R(10,29):R(4,z>70?12:8)
    building(x+a*6.7,z,w,h,z===114?9:R(13,20),tall?one(glazes):one(tiles),tall?5:6,true)
   }
  }
 }
 // Low skyline wrapping around the accessible neighbourhood.
 for(let s of sides)for(let i=0;i<48;i++){
  let x=s*R(173,242),z=R(-65,222)
  if(x<0&&z>42)continue
  building(x,z,10,R(4,15),12,one(tiles),6)
 }
}
function shop(side,z,col,word,h=6.5){
 const x=side*18
 box(x,Y,z,14,h,11.55,col);block(x,z,14,11.55)
 box(x,Y+h-.44,z,14.44,.41,11.84,cream)
 box(x,Y+h+.01,z,13.9,.24,11.7,one(tiles))
 const part=(a,b,d,w,t,l,c,m=0)=>box(side*(11-a),Y+b,z+d,w,t,l,c,m)
 part(.05,.36,0,.16,3.16,10.86,0x265368)
 for(let j=-5;j<=5;j++){
  part(.18,.42,j,.12,3.07,.079,cream)
  part(.29,3.57,j,1.77,.18,1,j%2?cream:0xe74742)
  part(1.14,3.33,j,.11,.32,1,j%2?cream:0xe74742)
 }
 part(.18,4.05,0,.24,1.36,9,0x224052)
 label(word,side*10.67,Y+4.33,z,.77,cream,-side*PI/2)
 for(let j of sides)part(.26,.12,j*5.51,.73,3.93,.49,cream)
}
function theater(){
 const x=16.9,z=6.8
 box(x,Y,z,12.4,9.1,11.6,0xd5775c);block(x,z,12.4,11.6)
 box(x,2.15,z,12.63,4.2,11.77,ink)
 for(let i=0;i<9;i++){
  box(10.48,2.18,z-5+i*1.28,.31,4.11,.14,cream)
  box(x-5.41+i*1.36,2.18,.844,.13,4.11,.27,cream)
 }
 box(x,6.23,z,15.57,1.42,15.6,0x5d2345)
 box(x,6.52,z,15.78,.86,15.73,0xffdb90,4)
 for(let k of [6.26,7.52])box(x,k,z,15.93,.112,15.92,neon,4)
 label('LOS ANGELES',x,6.712,-1.09,.47,ink,0,0)
 label('SUNSET',8.96,6.712,z,.48,ink,-PI/2,0)
 for(let j=0;j<34;j++){
  box(x-7.54+.454*j,6.08,-1.12,.113,.115,.14,warm,4)
  box(8.86,6.08,z-7.54+.454*j,.14,.115,.113,warm,4)
 }
 for(let j=0;j<4;j++){
  box(12.65,Y+7.23,2.64,6.1-j*.88,3+j*1.27,4.7-j*.98,0xf3ae79)
  box(12.65,Y+10.24+j*1.27,2.64,6.17-j*.88,.15,4.76-j*.98,mint,4)
 }
 box(10.29,7.69,.05,2.7,10.5,1.37,0xad2744)
 box(10.29,7.78,-.69,2.14,10.29,.14,0x632040)
 for(let j of sides){
  box(10.29+1.197*j,7.91,-.78,.084,10.12,.08,neon,4)
  box(10.29+1.034*j,7.91,-.78,.044,10.12,.08,warm,4)
 }
 for(let j=0;j<6;j++)label('CINEMA'[j],10.29,16.55-j*1.62,-.84,1.09,0xffdf8d,0,4,.167,.91)
}
function signal(x,z,dir,word){
 let y=Y+6.16
 pole(x,Y,z,.098,6.59,ink);bar([x,y,z],[x+dir*5.74,y,z],.083,ink)
 box(x+dir*4.9,y-1.33,z,.61,1.42,.43,ink)
 for(let j=0;j<3;j++)bar([x+dir*4.9,y-.187-.43*j,z-.21],[x+dir*4.9,y-.187-.43*j,z-.32],.154,[0xff5238,0x744231,0x235745][j],9,.154,j?0:4)
 box(x+dir*2.23,y-.86,z,3.93,.851,.13,cream)
 box(x+dir*2.23,y-.81,z,3.84,.742,.159,0x106955)
 label(word,x+dir*2.23,y-.627,z-.1,.376,cream,0,0,.13,.616)
}
function lantern(x,z,dir,y=Y){
 pole(x,y,z,.083,5.34,ink);pole(x,y,z,.188,.48,ink)
 bar([x,y+5.1,z],[x+.64*dir,y+5.87,z],.066,ink)
 box(x+1.24*dir,y+5.8,z,1.28,.135,.22,metal)
 box(x+1.62*dir,y+5.68,z,.85,.154,.29,0xffe590,4)
}
function boulevard(){
 for(let s of sides){
  for(let z of [-48,-6,39,80,115]){
   const len=z===115?15:z===-6?30:25
   box(s*8.94,Y-.039,z,3.88,.155,len,0xdcbfa7,1)
   for(let a=0;a<len;a+=2)rect(s*8.94,Y+.119,z-len/2+a,3.8,.018,0x967f77)
   for(let j=0;j<len;j+=8)box(s*7.02,Y+.069,z-len/2+j+1,.12,.063,2,0xe3483b)
  }
  for(let z of [-55,-42,-18,-8,3,10,30,43,51,72,85,96,111,124,139,156]){
   if(s>0&&(z===3||z===-8))continue
   const h=z===-8?10.23:z===3?11.5:z===10?13:R(8.8,14.35)
   palm(s*7.7,z,h,Y+.097,z<51,R(-.9,.86),false)
  }
  for(let z of [-48,-15,7,35,79,115])lantern(s*7.4,z,-s)
 }
 for(let z of [-19,-7,5])shop(-1,z,one(tiles),z===-7?'TACOS':z===5?'PACIFIC':'MOTEL',z===5?8:6.1)
 shop(1,-16,0xe3b888,'RECORDS')
 shop(1,-5.8,0x57a7a7,'CAFE')
 theater()
 signal(-7.45,12.71,1,'SUNSET BLVD')
 signal(7.42,54.75,-1,'VINE ST')
 for(let s of sides){
  for(let z of [-57,-36,7,28,45,88,105,118,128]){
   if(s>0&&z===-18||z===7&&s<0)continue
   car(s*5.74,z,one(auto),s)
  }
  for(let z of [-49,-11,31,78,117]){
   for(let a of [-48,41,141])if(a!==141||z>0)car(a+s*4.87,z+R(-2,2),one(auto),s)
  }
 }
 car(4.45,-10.36,0x13c7bd,1,true)
 car(-4.85,-1.25,0xf63b35,-1,true)
 // Long cast shadows and boulevard reflections.
 for(let z of [-8,3,10,30,43,72]){
  streak(-7,Y+.033,z,.73,z-4,.29,0x323342)
  for(let j=0;j<17;j++){
   let a=j*2.4
   face([.73,Y+.034,z-4],[.73+cos(a)*4,Y+.034,z-4+sin(a)*1.95],[.73+cos(a+.55)*2,Y+.034,z-4+sin(a+.55)],0x363747)
  }
 }
 for(let i=0;i<140;i++){
  rect(R(-6.6,6.6),Y+.021,R(-25,12),R(.025,.093),R(.24,1.22),one([0x555669,0x5b5864,0x484959,0x3e4152]))
 }
 // Road lettering and raised reflectors beside the centre line.
 for(let i=-27;i<128;i+=3)rect(0,Y+.04,i,.088,.184,0xffcd65,4)
 // Boutique strip with receding palms.
 for(let s of sides)for(let j=0;j<18;j++){
  let z=-58+j*6.2
  palm(-98+s*7.12,z,R(10,15),Y,j<10,R(-.62,.62))
  if(j%2===0){
   let x=-98+s*15
   box(x,Y,z,8,3.68,9,one(tiles));block(x,z,8,9)
   box(x,Y+3.68,z,8.48,.46,9.62,0xc85631)
   box(x-s*4,Y+.62,z,.18,2.27,5.55,ink,5)
   for(let k=-2;k<=2;k++)bush(-98+s*9,Y,z+k*1.5,1.08,0x4a863a)
  }
 }
}
function hills(x,z){
 const terrace=clamp((z-51)/76)*clamp((-x-51)/34)
 const shoulder=clamp((-x-47)/40)*clamp((z-63)/42)
 let alt=(36+9*sin(x*.049)+6*cos(z*.055)+6*value(x*.07,z*.07))*terrace+3*shoulder
 const crest=clamp((43-abs(x+123))*.083)*clamp((51-abs(z-104))*.041)
 alt=alt*(1-crest)+(26.5+(z-104)*.43+1.25*sin((x+118)*.113)+.063*(x+123))*crest
 let blendIn=clamp((52-hypot(x+92,z-157))*.053)
 return Y+alt*(1-blendIn)+46*blendIn
}
function ranges(){
 for(let [x,z,w,h,d] of [[-60,350,370,79,85],[140,347,282,66,86],[318,155,63,55,250],[-288,96,64,86,238],[-242,-83,83,42,62],[265,-67,112,33,57]]){
  let last=[]
  for(let j=0;j<9;j++){
   let row=[]
   for(let k=0;k<=46;k++){
    let a=T*k/46,r=1-j/8
    let X=x+cos(a)*w*r,Z=z+sin(a)*d*r
    row.push([X,h*(1-r)*(.69+value(X*.028,Z*.027)*.65)-.34,Z])
    if(k&&j)quad(last[k-1],row[k-1],row[k],last[k],one([0x646886,0x64647d,0x737484,0x707388]))
   }
   last=row
  }
 }
 let old=[]
 for(let z=50;z<=254;z+=3){
  let row=[]
  for(let x=-231;x<=-39;x+=3){
   const k=row.length,y=hills(x,z)
   row.push([x,y-.04,z])
   if(k&&old.length){
    let c=blend(0x537047,0xd4a25b,value(x*.05,z*.05))
    quad(old[k-1],old[k],row[k],row[k-1],tint(c,R(.905,1.13)),1)
   }
  }
  old=row
 }
 for(let j=0;j<110;j++){
  let x=R(-157,-88),z=R(65,103)
  if(abs(x+123)<32&&z>95)continue
  bush(x,hills(x,z)-.52,z,R(.68,1.6),one([0x647036,0x984e36,0x374d37]))
 }
 for(let j=0;j<730;j++){
  const x=R(-184,-54),z=R(59,214)
  if(hypot(x+92,z-157)<36||x> -153&&x< -92&&z>94&&z<111)continue
  bush(x,hills(x,z)-.49,z,R(.74,2.57),one([0x415f36,0x526838,0x4f7734,0x645c35]))
 }
 for(let a of [-1,1]){
  palm(-123+a*12.8,55,12,cityGround(-123+a*12.8,55),true)
  for(let k=0;k<16;k++){
   let x=-123+a*(4+rand()*6),z=R(51,60)
   bush(x,hills(x,z)-.33,z,R(.76,1.78),one([0x55782f,0x4c784a,0xde715e]))
  }
 }
 // Individually planted white letters on the rolling foothills.
 let word='HOLLYWOOD'
 for(let i=0;i<9;i++){
  const x=-123+(i-4)*6.73,z=104+cos(i*.68)*.84,y=hills(x,z)+.77
  for(let j of sides)bar([x+1.46*j,y-3.22,z+1.97],[x+j*1.46,y+6.09,z+.37],.084,metal)
  label(word[i],x+.105,y-.113,z+.145,6.57,0x58534e,0,0,.202,.67)
  label(word[i],x,y,z,6.57,0xfffdf8,0,0,.167,.67)
 }
 for(let j=0;j<3;j++){
  let x=-151+j*3.3,z=134,y=hills(x,z),h=24-j*5.6
  pole(x,y,z,.61,h,cream,4,.12)
  for(let t=1;t<h-3;t+=5)pole(x,y+t,z,.67-t/h*.42,2.7,0xb44243,4,.57-t/h*.44)
  pole(x,y+h,z,.134,.59,neon,6,.15,4)
 }
 // Griffith-inspired Art Deco observatory, on a walkable lookout terrace.
 let x=-92,y=48,z=161
 function dome(x,z,r,b){
  pole(x,b,z,r,.42,0x2e4951,28)
  for(let i=0;i<9;i++){
   let a=i*PI/18,f=(i+1)*PI/18
   pole(x,b+.42+r*sin(a),z,max(.02,r*cos(a)),r*(sin(f)-sin(a)),0x45786f,26,max(.02,r*cos(f)))
   for(let s of sides){
    const p=t=>[x+r*.106*s,b+.42+(r+.085)*sin(t),z-(r+.085)*cos(t)]
    bar(p(a),p(f),.093,ink)
   }
  }
 }
 rect(x,y+.013,z-6,35,32,0xdac8aa,1)
 box(x,y,z,28,5.18,9,0xfff0da);block(x,z,28,9)
 box(x,y+5.18,z,28.5,.41,9.6,0xc8af8a)
 box(x,y,z-3,10,7,8,cream)
 box(x,y+6.74,z-3,10.64,.33,8.5,0xe1bc85)
 box(x,y+.14,z-7,5.8,4.8,.13,0x203345)
 for(let k=-3;k<=3;k++)box(x+k*1.28,y,z-7.18,.47,5.19,.66,0xffedd3)
 for(let i of sides){
  for(let k=0;k<3;k++)box(x+i*4.71,y+5.4+k*.37,z-7.046,.76,.093,.16,0xb89964)
  for(let k=0;k<2;k++)pole(x+i*11.1,y,z-8.02-k*6.2,.122,2.18,ink)
  for(let k=0;k<2;k++)oval(x+i*11.1,y+2.27,z-8.02-k*6.2,.28,.28,.28,cream)
  for(let d=1;d<6;d++){
   let a=x+i*8.8,b=z-9-d*1.9
   rect(a,y+.024,b,5.84,2.15,0x659547,1)
   bush(a+i*2.39,y,b,.99,0x517239)
  }
 }
 label('OBSERVATORY' ,x,y+5.47,z-7.21,.526,0x594c43,0,0)
 dome(x,z,5.98,y+6.19)
 for(let s of sides){
  let u=x+12*s
  pole(u,y,z,4.15,5.48,cream,20)
  pole(u,y+4.06,z,4.17,.32,0x9f8262,20)
  dome(u,z,3.84,y+5.46)
  for(let q=-3;q<=3;q++)box(x+s*8+q*.83,y+.93,z-4.58,.48,2.78,.35,0x2a4a53)
  for(let j=0;j<6;j++)bush(x+14.4*s,y,z-8-1.83*j,1.3)
 }
 block(x,z-5.75,10,3)
 for(let j=0;j<5;j++)box(x,y+.004+j*.074,z-9+j*.35,10,.082,.366,0xd2b596)
 for(let s of sides)for(let j=0;j<6;j++)box(x+s*12.6,y+.03,z-10-2*j,2.46,.13,.19,0xa6907f)
}
function bridge(){
 const X=91
 rect(X,Y+.102,97,16,79,0x505365,1)
 for(let s of sides){
  rect(X+s*.154,Y+.114,97,.114,79,warm)
  rect(X+s*4.51,Y+.114,97,.113,79,cream)
  for(let k=0;k<3;k++){
   const z=58+k*25
   for(let i=0;i<19;i++){
    const p=t=>[X+s*(5.52+sin(PI*t)*1.19),Y+sin(PI*t)*8.24,z+t*25]
    bar(p(i/19),p((i+1)/19),.396,0xf8ead6,6)
    if(i>0&&i%2===0)bar(p(i/19),[X+s*5.52,Y+.48,z+i*25/19],.05,0xd1d8da,4)
    const glow=t=>add(p(t),[-s*.36,.09,0])
    bar(glow(i/19),glow((i+1)/19),.069,mint,4,.069,4)
   }
   lantern(X+s*5.55,z,-s)
  }
  box(X+s*5.63,Y,95.5,.43,.7,75,0xcebfaf)
  block(X+s*5.63,95.5,.42,75)
  box(X+s*7.22,Y,95.5,2.28,.19,75,0xbdaea3)
  for(let i=0;i<19;i++)rect(X+s*2.37,Y+.119,60+i*4,.088,2.4,cream)
 }
 car(87.43,84,0xffa91c,1,true)
 car(94.1,112,0x30a9ab,-1)
}
const pier=(x,z)=>z>=-191&&z< -90&&abs(x+54)<(z<=-141?17:5.55)
function lifeguard(x,z){
 const y=1.38
 for(let i of sides)for(let j of sides)bar([x+1.58*i,.2,z+1.42*j],[x+1.26*i,y+.25,z+1.21*j],.108,0x986749)
 box(x,y,z,5.02,.17,4.38,0x6895a8)
 box(x,y+.17,z,3.69,2.62,2.96,0x5fc9df)
 box(x,y+1.37,z,3.82,1,3.11,ink)
 for(let i=-2;i<=2;i++)box(x+i*.875,y+1.35,z,.114,1.08,3.19,0xb1eaf1)
 box(x,y+2.74,z,4.43,.23,3.82,0x3e87b3)
 for(let s of sides){
  for(let i=0;i<4;i++)box(x+s*2.34,y+.16,z-1.8+i*1.24,.068,.76,.068,cream)
  box(x+s*2.34,y+.87,z,.084,.089,3.85,cream)
 }
 box(x,y+.24,z+1.52,1.67,.99,.095,0x2179ae)
 label('26',x,y+.446,z+1.593,.598,cream,PI,0)
 pole(x+1.83,y+2.87,z,.036,2.5,cream)
 face([x+1.82,y+5.37,z],[x+1.82,y+4.49,z],[x+3.49,y+4.86,z],neon)
 for(let i=0;i<7;i++)box(x-1.94,.72+.116*i,z+5.02-.43*i,1.14,.126,.45,0x70b9cd)
 block(x,z,4.81,4)
}
function umbrella(x,z,color){
 pole(x,.23,z,.045,2.37,cream,5)
 const p=a=>[x+sin(a)*1.64,2.09,z+cos(a)*1.64]
 for(let j=0;j<12;j++){
  const a=p(j*T/12),b=p((j+1)*T/12),col=j%2?color:cream
  face(a,b,[x,2.78,z],col)
  face(a,b,add(mul(add(a,b),.5),[0,-.23,0]),tint(col,.75))
 }
}
function pacific(){
 // Sand grades down from the boardwalk, meeting a foamy waterline.
 quad([-240,2,-82],[240,2,-82],[240,.42,-106],[-240,.42,-106],0xf2cb88,1)
 quad([-240,.42,-106],[240,.42,-106],[240,-.07,-117],[-240,-.07,-117],0xdbad78,1)
 rect(0,Y-.011,-76,420,12,0xe5aa78,1)
 for(let s of sides)rect(0,Y+.02,-76+s*2.1,410,.083,cream)
 for(let i=-16;i<17;i++){
  let x=10*i
  if(abs(x+54)>8&&x<117)palm(x,-81.4,R(7,13),Y,abs(x-44)<29||abs(x+54)<18)
  if(i%2&&x<115)lantern(x,-71,-1)
 }
 for(let j=0;j<470;j++){
  let x=R(-176,160)
  rect(x,.055,R(-119.6,-114.5),R(.22,3),R(.028,.164),one([0x72dcd6,0xfdf9e2,0xabf8ea]))
 }
 for(let j=0;j<55;j++){
  let x=R(-155,145),z=R(-110,-90)
  if(abs(x+54)<19||abs(x-43)<11||abs(x+23)<10||x< -129)continue
  let col=one([0xff5845,0xffad24,0x2791cd,0x17b3a9])
  umbrella(x,z,col)
  rect(x+.82,cityGround(x,z)+.13,z-.28,.81,1.94,col)
 }
 lifeguard(43,-103);lifeguard(-12,-103);lifeguard(117,-104)
 // Boardwalk shops and beach volleyball.
 for(let x of [-81,-64,-40,20,49,79,110]){
  let c=one(tiles)
  box(x,Y,-59,11,4.76,9,c);block(x,-59,11,9)
  box(x,2.36,-63.54,9,2.28,.03,ink,5)
  box(x,4.58,-63.72,11.31,1.51,.41,0x165e6c)
  label(one(['SURF','TACOS','BEACH','CAFE']),x,4.98,-63.942,.76,warm)
 }
 for(let s of sides)pole(16+s*4,.4,-99,.066,3.1,cream)
 for(let j=0;j<8;j++)box(16,2.64+j*.117,-99,8,.023,.025,j===7?cream:ink)
 for(let j=0;j<32;j++)box(12+j*.25,2.64,-99,.02,.84,.02,ink)
 // Timber pier and illuminated amusement park.
 for(let j=0;j<181;j++){
  let z=-90-j*.56,w=z< -141?34:11.3
  rect(-54,Y+.024,z,w,.561,tint(0xbc825c,R(.87,1.12)),1)
  rect(-54,Y+.031,z-.27,w,.016,0x644e49)
  for(let s of sides){
   let x=-54+s*(w*.5-.06)
   if(j%4===0){
    pole(x,-.22,z,.174,3.46,0x774e3a)
    if(j%20===0)lantern(x,z,-s)
   }
   for(let h of [2.59,3.12])box(x,h,z,.092,.081,.568,cream)
  }
 }
 box(-54,1.63,-115.5,11.35,.375,51,0x734938)
 box(-54,1.63,-166,34,.375,50,0x734938)
 // Ramp from the path up to the pier.
 quad([-59.66,Y+.024,-90],[-48.34,Y+.024,-90],[-48.34,Y+.011,-81.8],[-59.66,Y+.011,-81.8],0xd39e6c,1)
 for(let side of sides){
  pole(-54+side*4.84,Y,-124,.18,6.5,0x197d9b)
  pole(-54+side*4.84,8.54,-124,.27,.34,warm,8)
 }
 box(-54,6.52,-124,10.5,1.64,.39,0x187daa)
 box(-54,8.14,-124,10.58,.094,.51,mint,4)
 label('SANTA MONICA',-54,7.09,-123.77,.54,cream,PI)
 let X=-62,z=-164,H=14.6,r=10.45
 const point=(a,h,d=0)=>[X+h*sin(a),H+h*cos(a),z+d]
 for(let s of sides)for(let j of sides)bar(point(0,0,s*1.19),[X+5.67*j,Y,z+s*2.91],.32,0x157bb0,8)
 for(let i=0;i<40;i++){
  let a=i*T/40,b=(i+1)*T/40
  for(let d of [-.97,.97])for(let q of [r,r-1.03])bar(point(a,q,d),point(b,q,d),.111,d>0?neon:cream,4,.111,d>0?4:0)
  bar(point(a,1.04,1.14),point(b,r,.98),.049,cream,4)
  bar(point(a,r-1,.98),point(b,r,.98),.069,warm,4,.069,4)
  if(i%2===0){
   let [x,y]=point(a,r)
   const c=[neon,0x249ded,warm,mint][(i/2)%4]
   box(x,y-1.11,z,1.43,.79,1.72,c,4)
   box(x,y-.31,z,1.32,.68,1.56,ink)
   box(x,y+.37,z,1.58,.23,1.81,c,4)
  }
 }
 bar([X,H,z-1.36],[X,H,z+1.36],1.61,0x16769a,20)
 bar([X,H,z+1.37],[X,H,z+1.44],1.15,warm,20,1.15,4)
 block(X,z,12,6.54)
 let last
 for(let i=0;i<=70;i++){
  const a=T*i/70
  let p=[-44+5.43*cos(a),7.46+2.19*sin(a*3)+1.16*sin(a*2),-164+16*sin(a)]
  if(last){
   bar(last,p,.21,0xffac16);bar(add(last,[0,.53,0]),add(p,[0,.53,0]),.076,neon,4,.076,4)
   if(i%3===0)bar(p,[p[0],Y,p[2]],.099,0x187f9b)
  }
  last=p
 }
 for(let i=0;i<3;i++){
  let x=-67+10*i,z=-184
  box(x,Y,z,6.86,3.22,5.3,one(tiles));block(x,z,6.86,5.3)
  pole(x,5.22,z,5,2.84,one([neon,warm,mint]),8,.13)
 }
}
export function cityGround(x,z){
 if(z< -82){
  if(pier(x,z)||z>=-90&&abs(x+54)<=5.55)return Y+.024
  return z>=-106?2+(z+82)*1.58/24:.42+(z+106)*.49/11
 }
 if(z>=50&&x<=-49)return hills(x,z)
 if(abs(x)>7&&abs(x)<10.94&&[[-48,25],[-6,30],[39,25],[80,25],[115,15]].some(([a,b])=>abs(z-a)<b/2))return 2.11
 return streetHeight(x,z)
}
export function cityFits(x,z,c){
  if(wet(x,z))return false
  if(x< -167||x>154||z>212||z< -190||z< -113&&!pier(x,z))return false
  if(c&&z< -90&&pier(c.x,c.z)!==pier(x,z)&&c.z< -90)return false
  if(z< -90&&pier(x,z)&&abs(x+54)>(z<=-141?16.65:5.24))return false
  for(let [a,b,d,e] of obstacles)if(x>a&&x<b&&z>d&&z<e)return false
  return true
}
export function moveCity(c,dx,dz){
 if(dx&&cityFits(c.x+dx,c.z,c))c.x+=dx
 if(dz&&cityFits(c.x,c.z+dz,c))c.z+=dz
 c.y=cityGround(c.x,c.z)+1.66
}
export function createCity(){
 obstacles.length=0;footprints.length=0
 downtown();boulevard();bridge();ranges();pacific();chinatown();airport()
 // The path from the housing blocks onto the hill ends in a stand of palms.
 rect(-123,1.994,36,39,31,0x819850,1)
 rect(-123,2.002,36,4.2,31,0xe6bb81,1)
 for(let i=0;i<110;i++){
  let z=R(32,51),x=-123+one(sides)*R(3.42,16)
  bush(x,1.96,z,R(.34,1.06),one([0x79904a,0x4c7136,0xd98441,0x7a9e43]))
 }
 for(let i=0;i<450;i++){
  let x=-123+R(-3.4,3.4),z=R(35,51)
  rect(x,2.014,z,R(.026,.124),R(.022,.077),abs(x+123)<2.1?one([0xeaac78,0xc58d50,0xe9cf96]):0x667838)
 }
 for(let d of sides){
  for(let n=0;n<4;n++){
   const x=-123+d*2.73,z=42+n*2.64
   pole(x,1.88,z,.109,1.09,0x8c6044,6)
   if(n<3)bar([x,2.72,z],[x,2.72,z+2.64],.047,0xb78e62,4)
  }
 }
 districts({bar,pole,oval,rect,box,block,bush,label,car,palm,streak,lantern,building,signal,hills,cityGround,obstacles})
 return finish()
}

function chinatown(){
 const X=-25
 const red=0xb82222,gold=0xffbc4e,green=0x207567
 for(let s of sides){
  for(let j=0;j<2;j++){
   let x=X+s*(4.4+2.69*j)
   pole(x,Y,207,.514,1,0x8f8886,8)
   pole(x,Y+.81,207,.351,7.9-j*2,red,10)
   block(x,207,.72,.72)
   for(let h of [3,3.4,7.1,7.46,8.85-j*1.1])pole(x,h,207,.372,.133,gold,10)
  }
 }
 function roof(x,y,z,w){
  box(x,y-.31,z,w,.373,2.25,red)
  box(x,y+.046,z,w,.093,2.47,gold,4)
  for(let dir of sides)for(let k=-10;k<10;k++){
   const p=(i,t)=>[x+w*.055*i*(t?.77:1),y+.16+.9*t+(.89-.43*t)*(i/10)**6,z+dir*(1-t)*1.52]
   quad(p(k,0),p(k+1,0),p(k+1,1),p(k,1),tint(green,k%2?.75:1.21))
   bar(p(k,0),p(k+1,0),.063,warm,4,.063,4)
   bar(p(k,0),p(k,1),.058,green,4)
  }
 }
 for(let s of sides)roof(X+s*5.82,8.12,207,3.95)
 box(X,8.15,207,9.62,2.66,1.52,red)
 box(X,8.4,206.15,7.86,1.58,.27,gold)
 box(X,8.53,206.013,7.64,1.32,.11,0x133d46)
 label('CHINATOWN',X,8.88,205.93,.63,warm)
 roof(X,10.71,207,10.2)
 for(let z of [194,201,214,219]){
  const cord=x=>[X+x,7.7+x*x*.031,z]
  for(let i=-9;i<=9;i++){
   bar(cord(i),cord(i+1),.019,black,3)
   if(i%2===0){
    let [x,y]=cord(i)
    pole(x,y-.17,z,.043,.181,ink)
    for(let k=0;k<6;k++)pole(x,y-.96+k*.136,z,.213+sin(k*PI/6)*.19,.136,k%2?0xff5722:0xe63122,10,.213+sin((k+1)*PI/6)*.19,4)
    pole(x,y-1.018,z,.2,.11,warm,6,.2,4)
    pole(x,y-1.29,z,.038,.29,warm,4)
   }
  }
 }
}
function airport(){
 const X=141
 // Googie-inspired space-age pavilion with a pair of crossing parabolic arches.
 for(let d of sides){
  const p=t=>[X+11.45*t,Y+10.6*(1-t*t),-72+d*6.15*t]
  for(let i=-14;i<14;i++)bar(p(i/14),p((i+1)/14),.338,0xfffaf1,7)
 }
 pole(X,Y,-72,1.26,4.15,cream,14)
 pole(X,Y+4.1,-72,2.77,.95,cream,28,5.92)
 pole(X,Y+5.05,-72,5.65,1.39,0x244457,28)
 pole(X,Y+6.44,-72,5.93,.132,mint,28,5.94,4)
 pole(X,Y+6.572,-72,5.94,.67,cream,28,1.3)
 block(X,-72,4,4)
 for(let dir of sides)for(let j=0;j<9;j++){
  const x=X+dir*(9+j*2.61),h=3.81+j*.69
  pole(x,2,-63,.47,h,[0x40e0fa,0x61aaff,0xa577f2,0xec749d][j%4],8,.47,4)
  block(x,-63,.83,.83)
 }
 box(X,2,-61,14,.44,1.44,0x384964)
 label('LAX',X,2.76,-60.96,3.07,0x376795,PI,0,.225,.8)
 block(X,-61,14,1.65)
 for(let s of sides)for(let i=0;i<12;i++)bush(X+s*(5.7+.92*i),2,-60.76,.93)
}
