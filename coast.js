import {level,beginTower,endTower,face,quad,finish,unit,sub,add,mul,cross,rand as r,blend,tint,clamp,mix,value} from './engine.js?v=11'
const {sin,cos,abs,max,min,PI,exp,sqrt,hypot}=Math,T=2*PI
const p=(x,y,z)=>[x,y,z],up=[0,1,0],pick=a=>a[r()*a.length|0],R=(a,b)=>mix(a,b,r())
const ring=(x,y,z,rad,a)=>[x+rad*sin(a),y,z+rad*cos(a)]
const navy=0x233847,white=0xfff8e6,red=0xe9442b
function lit(c,l){
 return l>=0?tint(c,.84+.23*l):blend(tint(c,.84),blend(tint(c,.49),0x567396,.25),-l)
}
function box(x,y,z,w,h,d,c){
 let a=[x-w/2,y-h/2,z-d/2],b=add(a,[w,0,0]),e=add(a,[0,0,d]),f=add(b,[0,0,d]),t=[0,h,0]
 let A=add(a,t),B=add(b,t),E=add(e,t),F=add(f,t)
 quad(a,b,B,A,tint(c,.91));quad(e,f,F,E,lit(c,-.5));quad(a,e,E,A,tint(c,1.08));quad(b,f,F,B,lit(c,-.96))
 quad(A,B,F,E,tint(c,1.14));quad(a,b,f,e,tint(c,.5))
}
function beam(a,b,rad,col,n=6,rb=rad){
 let d=unit(sub(b,a)),u=unit(cross(d,abs(d[1])>.9?[0,0,1]:up)),v=cross(d,u)
 let axis=x=>add(mul(u,sin(x)),mul(v,cos(x)))
 for(let i=0;i<n;i++){
  let n1=axis(T*i/n),n2=axis(T*(i+1)/n),nm=axis(T*(i+.5)/n)
  let x=add(a,mul(n1,rad)),y=add(a,mul(n2,rad)),z=add(b,mul(n2,rb)),w=add(b,mul(n1,rb))
  quad(x,y,z,w,lit(col,-nm[0]*.84+nm[1]*.66-nm[2]*.3))
  face(b,w,z,tint(col,1.1))
 }
}
function cylinder(x,y,z,ra,rb,h,col,n=28,kind=0){
 for(let i=0;i<n;i++){
  let a=i*T/n,b=(i+1)*T/n,l=-sin((a+b)/2-.14)
  let A=ring(x,y,z,ra,a),B=ring(x,y,z,ra,b),C=ring(x,y+h,z,rb,b),D=ring(x,y+h,z,rb,a)
  quad(A,B,C,D,lit(col,l),kind);face([x,y+h,z],D,C,tint(col,1.04))
 }
}
function hull(x,y,z,dx,dy,dz,col,rough=.18,n=7,tilt=0,leaf=false){
 let rings=[],a0=r()*T
 for(let k=0;k<3;k++){
  let pts=[],s=[.78,1,.7][k],ang=a0+k*.29
  for(let i=0;i<n;i++){
   let a=ang+T*i/n,xx=dx*cos(a)*s*R(1-rough,1+rough),zz=dz*sin(a)*s*R(1-rough,1+rough)
   pts.push([x+xx,y+dy*([-.7,.08,.67][k]+R(-rough,rough))+xx*tilt,z+zz])
  }rings.push(pts)
 }
 function f(a,b,c){
  let nm=unit(cross(sub(b,a),sub(c,a))),l=-.68*nm[0]+.75*nm[1]-.21*nm[2]
  let color=lit(col,l)
  if(leaf)color=blend(color,l<0?0x154446:0xb4ce33,clamp(.09+l*.16+R(-.12,.13)))
  face(a,b,c,tint(color,R(.94,1.07)))
 }
 for(let i=0;i<n;i++){
  let j=(i+1)%n
  for(let k=0;k<2;k++){let a=rings[k],b=rings[k+1];f(a[i],b[i],a[j]);f(a[j],b[i],b[j])}
  f(rings[2][i],[x,y+dy*.94,z],rings[2][j]);f(rings[0][i],rings[0][j],[x,y-dy,z])
 }
}
export const path=z=>z<0?.08*z: .172*z-1.53*sin(z*.265)-.8*Math.sin(z*.085)
export const edge=z=>-3.14+z*.119+.45*sin(z*.38)+.92*sin(z*.16)-2.4*exp(-((z-33)**2)/32)+.9*max(0,z-40)
const width=z=>1.08+.12*sin(z*.5)+.19*cos(z*.23)
export function ground(x,z){
 let dx=x-path(z),s=clamp((dx-1)*.23),rise=exp(-((z-33)**2)/100)
 return 7.65-2.12*sin(z*.098)+.43*rise+.15*sin(.6*x+.29*z)+.06*sin(.92*z+.83*x)+s*(.62+.54*cos(z*.23)+.45*sin(.6*x)+1.38*exp(-((z-18)**2)/54))-.32*exp((edge(z)-x)*1.7)
}
export const tower=[7.38,ground(7.38,35)-.15,35]
const home=[12.65,ground(12.65,31)-.41,31]
const pine=[[7.3,12,1.25],[9,14,.86],[9.2,10,.85],[10,20,.9],[16,29,.8],[15,34,1.3],[12,38,.8],[14,39,1.2],[14,42,.75],[14,23,.56],[4,-4,1.24],[1,-10,1.3],[-1,-12,.61],[13,9,1.08],[16,-2,1.6],[18,20,1.25]]
function shade(x,z){
 let l=1
 for(let [px,pz,S] of pine){
  let a=x-px-S*1.95,b=z-pz-S*.73
  if(abs(a)>4.6*S||abs(b)>3*S)continue
  if(a*a*.6+b*b<S*S*3.9)l=.62+.2*value(x*1.9,z*1.9)
 }
 if((x-6.6)**2+(z-35)**2<6)l*=.76
 if(x>6.6&&x<18&&abs(z-35-.29*(x-6.6))<1.64)l*=.69
 if(x>10&&x<17&&z>29.1&&z<34)l*=.74
 return l
}
function land(){
 let last=[]
 for(let j=0;j<=240;j++){
  let z=-17+j*.265,line=[],le=edge(z),cx=path(z),wd=width(z)
  for(let i=0;i<=61;i++){
   let u=i/61,x=le+(i<42?i*.3:12.6+(i-42)*1.1)
   let pt=[x,ground(x,z),z];line.push(pt)
   if(!j||!i)continue
   let xx=x-.15,zz=z-.13,v=value(xx*.32,zz*.32),w=value(xx*.94,zz*.94)
   let q=abs(xx-cx)-wd+(w-.5)*.54
   let f=clamp(q*3+.72)
   let grass=blend(0x649632,0xc6d94a,clamp(v*1.5-.22+.28*(w-.5)))
   if(xx>cx+4)grass=blend(grass,0x408745,.47)
   let c=blend(blend(0xe4b77d,0xffdfaa,v),grass,f)
   c=tint(c,shade(xx,zz)*R(.954,1.032))
   quad(last[i-1],last[i],pt,line[i-1],c,f>.55?2:1)
   if(i===1){
    let a=line[0],b=last[0]
    quad(a,b,[b[0]+.22,-1,b[2]],[a[0]+.22,-1,z],0x7c7366)
   }
  }
  last=line
 }
 for(let i=0;i<1220;i++){
  let z=R(-12,40),x=path(z)+R(-1,1)*width(z),y=ground(x,z)+.012,s=R(.012,.125)
  let c=tint(pick([0xc49769,0xc29d72,0xe1b879,0xffefc9]),shade(x,z))
  quad([x-s,y,z],[x,y+.015,z+s*.72],[x+s,y,z],[x+s*.45,y,z-s*.65],c)
 }
 for(let z=-17;z<48;z+=R(.53,1.3)){
  let x=edge(z),y=ground(x,z)
  hull(x+.53,y*.43,z,R(1.12,2.18),y*.66,R(1.3,2.1),pick([0x988673,0xbd9d7f,0x9b8775]),.21,6,.31)
  if(r()<.72)hull(x+.15,y-.27,z,R(.68,1.21),R(.45,1),1,0xa8ad48,.14,5,.26)
  hull(x-R(.7,3),.36,z,1.65,R(.6,2),1.9,0x706b63)
 }
}
function fence(){
 const post=z=>{let x=max(edge(z)+.46,path(z)-width(z)-.42);return [x,ground(x,z),z]}
 let old=null
 for(let z=-9;z<32;z+=2.72){
  let a=post(z),t=add(a,[R(-.065,.065),R(.91,1.14),R(-.052,.052)]),s=.113
  beam(add(a,[0,-.23,0]),t,s,pick([0x936441,0x9b6e49,0x77523b]),5,s*.82)
  for(let i=0;i<4;i++){
    let off=mul([cos(i*2.4),0,sin(i*2.4)],s*.84)
    beam(add(a,off),add(t,mul(off,.93)),.007,0x5d3f2d,3)
  }
  for(let k=0;k<2;k++){
   let end=add(t,[0,-.13-.4*k,0])
   for(let j=0;j<3;j++){let o=add(end,[0,.023*j,0]);beam(o,add(o,[0,.022,0]),.112,j===1?0x9d784c:0xdabc83,8)}
   if(old){
    let u=add(old,[0,-.13-.4*k,0]),v=u
    for(let i=1;i<=10;i++){
     let w=i*.1,q=add(add(u,mul(sub(end,u),w)),[0,-.19*sin(PI*w),0])
     beam(v,q,k?.018:.027,0xbba478,5)
     v=q
    }
   }
  }
  old=t
  for(let i=0;i<6;i++){
   let v=a[0]+i*.2,w=z+i*.056
   let pt=(x,z)=>[x,ground(x,z)+.021,z]
   quad(pt(v,w-.089),pt(v,w+.089),pt(v+.2,w+.145),pt(v+.2,w-.033),0x8d784e)
  }
 }
}
function lighthouse(){
 let [x,y,z]=tower; beginTower()
 const cy=(h,a,b,d,c,n=40)=>cylinder(x,y+h,z,a,b,d,c,n,3)
 cy(-.56,2.19,2.12,.87,0xb09c86);cy(.3,2.18,2.18,.2,0xf2dfbb)
 cy(.47,1.95,1.84,2.56,white);cy(3.03,1.84,1.69,2.48,red);cy(5.51,1.69,1.54,2.58,white)
 cy(8.09,1.54,1.48,1.26,red);cy(9.35,1.5,1.9,.42,0xba3320)
 cy(9.77,2.04,2.04,.21,navy);cy(9.98,2,1.92,.08,0xf8edcd)
 cy(10.06,1.26,1.26,.54,0xdc4125);cy(10.58,1.32,1.32,.11,navy)
 cy(10.68,1.17,1.17,1.26,0x76b5be,12)
 for(let i=0;i<12;i++){
  let a=T*i/12,b=T*(i+1)/12
  let q=(ang,h,rd=1.185)=>ring(x,y+h,z,rd,ang)
  beam(q(a,10.65),q(a,11.99),.048,navy,5)
  quad(q(a,10.74),q(b,10.74),q(b,11.22),q(a,11.05),0x345770)
  quad(q(a+.05,11.45,1.22),q(b-.04,11.45,1.22),q(b-.04,11.73,1.22),q(a+.05,11.73,1.22),0xffdf89)
 }
 cy(11.92,1.45,1.46,.14,navy);cy(12.06,1.45,.99,.52,0xde3521)
 cy(12.58,.99,.55,.28,red);cy(12.86,.55,.14,.17,red);cy(13.02,.12,.03,.88,navy,10)
 for(let i=0;i<24;i++){
  let a=T*i/24,b=T*(i+1)/24,q=(a,h)=>ring(x,y+h,z,1.94,a)
  beam(q(a,10.01),q(a,10.93),.027,navy,4)
  for(let h of [10.41,10.91])beam(q(a,h),q(b,h),.03,navy,5)
 }
 for(let i=0;i<12;i++){
  let a=T*i/12
  beam(ring(x,y+9.08,z,1.43,a),ring(x,y+9.8,z,1.95,a),.09,navy,5)
 }
 for(let i=0;i<3;i++){
  let h=[1.48,4.34,6.86][i],radius=[1.97,1.815,1.675][i]
  for(let j=0;j<4;j++){
   let angle=PI+.34+j*PI/2
   const q=(u,v,d)=>ring(x,y+h+v,z,radius+d,angle+u)
   let door=!i&&!j,wd=door?.27:.138,hh=door?1:.44
   let rect=(w,h,d,c)=>quad(q(-w,-h,d),q(w,-h,d),q(w,h,d),q(-w,h,d),c)
   rect(wd+.06,hh+.1,.08,i===1?0xffebcf:0xd2bfa1)
   rect(wd,hh,.13,door?0x23556a:0x1b3849)
   if(!door){rect(wd-.04,hh-.06,.15,0x3e7282);rect(wd,.032,.16,white);rect(.014,hh,.16,white)}
   beam(q(-wd-.05,-hh-.08,.1),q(wd+.05,-hh-.08,.1),.064,navy,4)
  }
 }
 for(let i=0;i<5;i++)box(x-.76,y+i*.102,z-2.96+.24*i,1.58,.19,.35,0xc2ae95);endTower()
}
function cottage(x,y,z,s=1){
 function part(a,b,c,w,h,d,color){box(x+s*a,y+b*s,z+c*s,w*s,h*s,d*s,color)}
 function at(a,b,c){return [x+s*a,y+s*b,z+s*c]}
 part(0,1.33,0,5.8,3.26,4,0xffefc8)
 part(0,.31,0,5.91,.42,4.12,0xba9d7c)
 for(let side of [-1,1]){
  let c=side<0?0xe25b35:0xad3726
  face(at(2.9*side,2.94,-2),at(2.9*side,4.41,0),at(2.9*side,2.94,2),0xfff3d4)
  quad(at(-3.2,2.85,2.38*side),at(3.2,2.85,2.38*side),at(3.2,4.52,0),at(-3.2,4.52,0),c)
  for(let i=-3.18;i<3.21;i+=.213)beam(at(i,2.84,2.39*side),at(i,4.52,0),s*.065,0xd2502a,5)
  part(0,2.8,side*2.37,6.46,.16,.16,0x883e30)
  beam(at(-3.21,2.78,2.4*side),at(-3.21,4.53,0),s*.121,0xffdfb0,5)
  for(let a of [0,1.92,-1.92]){
   let door=!a&&side===-1
   part(a,door?1.33:1.72,side*2.025,1.09,door?2.18:1.32,.08,0xfaf6e9)
   part(a,door?1.25:1.7,side*2.08,.87,door?2:1.11,.052,0x1c5361)
   part(a,1.76,side*2.14,.77,.065,.065,white)
   part(a,1.73,side*2.14,.052,1,.072,white)
   if(!door)for(let k of [-1,1])part(a+k*.65,1.7,side*2.14,.28,1.24,.085,0x338587)
  }
  for(let a of [-.88,.88]){
   part(2.92*side,1.7,a,.1,1.3,1,white);part(2.98*side,1.7,a,.06,1.14,.83,0x295562)
   part(3.02*side,1.75,a,.06,.07,.86,white);part(3.02*side,1.7,a,.06,1.11,.05,white)
  }
 }
 part(0,4.53,0,6.5,.18,.2,0xf1763d)
 part(1.74,4.12,.33,.73,2.52,.76,0xfde5bb);part(1.74,5.36,.33,.87,.21,.93,0xc65534)
}
function tree(x,z,s){
 let y=ground(x,z)-.18,tilt=R(-.45,.4)
 let trunk=[x+tilt*s,y+3.05*s,z]
 beam([x,y,z],trunk,.24*s,0x6b4732,8,s*.13)
 for(let j=0;j<7;j++){
  let u=R(0,T),w=R(.25,1.88)*s,a=add(trunk,[sin(u)*w,R(-.39,1.16)*s,cos(u)*w])
  beam([trunk[0],trunk[1]-s*R(.45,1.46),z],a,.096*s,0x63442e,6,.049*s)
  for(let i=0;i<5;i++){
   let d=R(.51,1.12)*s
   let xx=a[0]+R(-.85,.85)*s,zz=a[2]+R(-.83,.83)*s
   hull(xx,a[1]+R(-.16,.62)*s,zz,d,d*.77,d*.92,pick([0x33753d,0x52883a,0x297648,0x629433,0x2e7637]),.19,5,0,true)
  }
 }
}
function island(x,z,w,h,d,color){
 let old=[]
 for(let k=0;k<=8;k++){
  let row=[]
  for(let i=0;i<=42;i++){
   let a=T*i/42,s=(1-k/8)**.61*(.89+.14*sin(3*a)+.12*sin(7*a+2)+.07*sin(a*11))
   let xx=x+cos(a)*s*w,zz=z+sin(a)*s*d
   let y=h*((k/8)**.78*(.65+.47*value(xx*.08,zz*.08))+.085*value(xx*.47,zz*.47))-.38
   if(k===0)y=-2
   row.push([xx,y,zz])
   if(i&&k){
    let c=tint(color,.86+.27*value(xx*.09,zz*.1)+.08*cos(a+PI))
    if(k<2)c=blend(c,0x626977,.48)
    quad(old[i-1],row[i-1],row[i],old[i],c)
   }
  }
  old=row
 }
}
function foam(x,z,w,d){
 for(let i=0;i<45;i++){
  let a=r()*T,xx=x+cos(a)*w*R(.8,1.3),zz=z+sin(a)*d*R(.8,1.3),s=R(.06,.47)*min(w,3)
  quad([xx-s,.028,zz],[xx,.02,zz+s*.2],[xx+s,.025,zz-.02],[xx,.02,zz-.14],pick([0xcbfffb,0x8febdf,0x69deda]))
 }
}
function sail(x,z,s,c){
 function Q(a,b,d=0){return [x+a*s,b*s,z+d*s]}
 let a=Q(-2,.59),b=Q(2.21,.67),t=Q(.17,5.56)
 quad(a,b,Q(1.47,.02),Q(-1.53,.02),white)
 quad(a,b,Q(1.87,.39,-.02),Q(-1.85,.36,-.02),0x163f5a)
 beam(Q(.17,.43,-.06),t,.038*s,navy,4)
 face(Q(.1,5.42),Q(-1.86,1),Q(.1,1),white)
 face(Q(.29,4.87),Q(.29,1.09),Q(2.16,.92),c)
 face(Q(.15,5.6),Q(.15,5.24),Q(-.64,5.42),red)
 for(let i=0;i<18;i++){
  let h=r()*2.04,u=R(-1.7,1.5)
  let p=(a,b)=>Q(a,.02,-.36-h+b)
  quad(p(u-.5,0),p(u-.3,.24),p(u+.52,.19),p(u+.31,0),h>.62?0x68c4dc:0x207591)
 }
}
function offshore(){
 for(let i=0;i<16;i++){
  let a=i*.42,d=R(185,244)
  if(i===0||i===15||i===14)continue
  island(sin(a)*d,cos(a)*d,R(42,99),R(9,24),R(24,55),0x447394)
 }
 island(-73,102,44,10,21,0x326977);island(-58,77,26,8.5,14,0x368462);island(-103,41,54,22,31,0x508967)
 island(-43,54,12,4.2,10,0x5b9756);island(-45,47,12,7.5,8,0x4d9552)
 island(77,92,54,16,15,0x468d71);island(3,-75,32,17,12,0x37766a)
 for(let i=0;i<64;i++){
  let x=R(-76,-57),z=R(63,70),w=R(.84,2.2)
  box(x,1.05,z,w,R(2.35,2.8),1.6,white);box(x,2.5,z,w*1.1,.62,1.8,pick([0xe38159,0xf2ad6d]))
 }
 for(let [x,z,s] of [[-10,22,1.5],[-7,23,.9],[-16,35,1.22],[-19,33,.71],[-15,9,2],[-8,-9,1.65],[-5,15,.5],[-5,41,.81],[-4,39,.58],[-8,52,.45],[-22,34,.4],[-3,26,.64]]){
  hull(x,.13,z,s*1.28,s*1.09,s,0x857971,.22,6,.27)
  hull(x+.81*s,.01,z+.42*s,s*.9,s*.67,s*.87,0x595c59)
  foam(x,z,s*1.58,s*1.13)
 }
 for(let z=-14;z<44;z+=2.15)foam(edge(z)-2.69,z,2.08,2.47)
 sail(-11.8,47,.94,0xffc451);sail(-3.55,66,.66,0xfff7df);sail(-27,31,1.72,0xff7448);sail(-40,-8,1.45,white);sail(26,85,1.33,red)
}
function gardens(){
 for(let i=0;i<470;i++){
  let z=R(-9,41),x=R(edge(z),path(z)+10),y=ground(x,z),s=R(.09,.54)
  if(abs(x-path(z))<width(z)+.34||hypot(x-tower[0],z-tower[2])<2.2)continue
  if(r()<.35)hull(x,y,z,s*1.5,s*.83,s*1.1,pick([0xc3b49a,0xa99070,0xbcb89a]),.17,5)
  else for(let j=0;j<3;j++)hull(x+R(-s,s),y+s*.31,z+R(-s,s),s*1.4,s,s,pick([0x73a520,0x529435,0x498844,0x7dae2a]),.24,5,0,true)
 }
 level(1)
 for(let i=0;i<20800;i++){
  let z=R(-8,39),x=R(edge(z),path(z)+7)
  if(i<8900){z=R(1.25,15);x=path(z)+pick([-1,1])*R(.96,3.8)}
  if(x<edge(z)||abs(x-path(z))<width(z)-.11+r()*.23)continue
  let y=ground(x,z),s=R(.057,.35)*(.48+value(x,z)),k=shade(x,z)
  let col=tint(pick([0x518519,0x789b25,0x548522,0xa6bf28,0xc7cf41,0xffda62,0xcbd640]),k)
  for(let j=0;j<3;j++){
   let u=x+R(-.104,.104),w=z+R(-.093,.093),rad=R(.012,.049),h=s*R(.6,1.44)
   face([u-rad,y-.051,w-.02],[u+rad,y-.05,w+.02],[u+R(-h*.37,h*.63),y+h,w+R(-.11,.1)],tint(col,R(.86,1.08)))
  }
 }
 level(2)
 for(let i=0;i<230;i++){
  let z=R(-8,36),x=R(edge(z),path(z)+6),col=pick([0xfffffc,0xffae08,0xfffcea,0xff692c,0xffdb12,0xfeffda])
  if(i<92){z=R(2.4,12);x=path(z)+pick([-1,1])*R(1.39,3.43)}
  let h=R(.29,.64)
  for(let j=0;j<16;j++){
   let a=x+R(-.74,.74),b=z+R(-.66,.66)
   if(abs(a-path(b))<width(b)+.06||a<edge(b))continue
   let y=ground(a,b),s=R(.025,.057),t=y+h*R(.53,1.12),bb=b-.037
   face([a-s*.23,y,b],[a+s*.19,y,b],[a+.053,t,b],0x64812e);a+=.053
   let n=b>12?4:7
   for(let q=0;q<n;q++){
    let angle=q*T/n
    let at=u=>[a+cos(u)*s,t+sin(u)*s*.78+s*.26,b+sin(u)*s*.72]
    face([a,t,b],at(angle-.44),at(angle+.44),col)
   }
   if(n>4)face([a-s*.45,t-s*.1,bb],[a+s*.41,t-s*.1,bb],[a,t+s*.45,bb],0xf29c15)
  }
 }
}
export function create(){
 offshore();land();lighthouse();cottage(...home);cottage(5.25,ground(5.25,-12)-.3,-12,.97)
 cottage(18.25,ground(18.25,11)-.31,11,1.17)
 fence();for(let a of pine)tree(...a);gardens();level(0)
 island(-72,165,56,19,30,0x397199)
 island(-53,139,29,13,18,0x28698a)
 island(-33,132,24,10,14,0x377596)
 island(-8,199,36,13,15,0x4a91b5)
 island(-62,94,32,11.5,22,0x257579)
 island(-48,62,17,4.7,10,0x388152)
 island(65,20,45,34,33,0x518845)
 island(55,-32,42,28,32,0x40683f)
 finish()
}
