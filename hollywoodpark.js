import {quad,face,tint} from './engine.js?v=23'
import {bar,oval} from './losangeles.js?v=23'
import {T,pearl,ink,glass,steel,gold} from './architecture.js?v=26'
const {sin,cos,PI,min,max,hypot,abs}=Math
// Radial intersections with the two OSM footprints, at 3.75 degree intervals.
const perimeter=[128.0,132.2,137.6,144.3,152.3,162.1,174.4,190.0,210.1,236.9,274.3,325.7,336.0,308.4,282.9,261.7,244.2,229.4,216.9,206.0,195.6,186.1,177.3,169.2,161.7,155.1,149.2,143.9,139.3,135.5,132.1,129.3,127.0,125.0,123.3,122.0,120.8,119.6,118.8,118.2,117.8,117.7,117.8,118.1,118.6,119.3,120.2,121.3,122.3,123.7,125.3,127.0,128.8,130.8,133.0,135.2,137.4,139.6,141.7,144.1,146.5,148.5,149.9,151.0,151.9,152.4,153.0,154.4,156.4,158.3,160.8,164.0,167.5,171.6,176.2,181.6,187.9,192.7,191.6,180.5,166.0,154.8,146.0,138.9,133.2,128.5,125.1,122.6,120.6,119.3,118.5,118.6,119.2,120.5,122.4,124.9],stand=[122.5,124.2,125.8,127.8,129.7,131.8,134.0,136.2,138.2,140.3,143.1,145.4,147.3,149.0,150.1,151.1,151.7,151.9,152.0,151.4,150.6,149.2,147.9,145.9,144.1,141.2,138.6,136.6,134.0,132.1,130.2,128.9,127.0,125.0,123.3,122.0,120.8,119.6,118.8,118.2,117.8,117.7,117.8,118.1,118.6,119.3,120.2,121.3,122.3,123.7,125.3,127.0,128.8,130.8,133.0,135.2,137.4,139.6,141.7,144.1,146.5,148.5,149.9,151.0,151.9,152.4,152.5,152.1,151.2,149.9,148.4,146.6,144.6,142.5,140.3,137.9,135.6,133.4,131.2,129.3,127.7,126.0,124.2,122.6,121.5,120.4,119.6,118.9,118.4,118.3,118.5,118.6,119.2,119.4,120.0,121.1]
export function sofi({P,slab,ring,beam,D,hit,tree,H,text,near,loop}){
 const step=D<1250?1:D<2700?2:4,n=96/step,blue=0x2366af
 const point=(i,t,off=0)=>{
  const j=i*step%96,a=T*j/96,r=perimeter[j]*t,u=r*cos(a),v=r*sin(a)
  const y=62-.00073*((u-23)**2+(v-12)**2)-.000079*(u+v)**2
  return P(u,v,max(7,y)+off)
 }
 const bowl=(i,k,h)=>{
  const j=i*step%96,a=T*j/96
  return P(stand[j]*k*cos(a),stand[j]*k*sin(a),h)
 }
 // The sloping edges meet the colonnade at different elevations.
 const band=(i,a,b,c,m=0)=>quad(a(i),a(i+1),b(i+1),b(i),c,m)
 const roof=(t,h=0)=>i=>point(i,t,h),seats=(t,h)=>i=>bowl(i,t,h)
 const inside=i=>point(i,min(.945,stand[i*step%96]/perimeter[i*step%96]*.925))
 for(let i=0;i<n;i++){
  const a=T*i/n
  band(i,seats(.87,-4),seats(.955,28),0x2a4456,45)
  for(let j=0;j<4;j++){
   const h=4+j*7.4,k=.896+j*.022
   band(i,seats(k,h),seats(k+.017,h+1.6),j===3?blue:pearl)
   band(i,seats(k+.017,h+1.6),seats(k+.018,h+1.86),gold,4)
  }
  if(D<1700){
   band(i,seats(.38,0),seats(.91,27),0x204879)
   band(i,seats(.39,28),seats(.39,37),0x2470c9,4)
   band(i,seats(.39,37),seats(.39,38),pearl)
   band(i,seats(.66,16),seats(.67,17),gold,4)
  }
  const panels=D<1400?12:5
  for(let j=0;j<panels;j++){
   const skin=k=>q=>point(q,k/panels*min(.945,stand[q*step%96]/perimeter[q*step%96]*.925))
   // A silvery ETFE mesh over the bowl. Preserve open glazing bays.
   const c=tint(0x94b5cb,.95+.045*sin(a*2)+.027*sin(j*.65))
   if(!near||j!==10||i%4!==1)band(i,skin(j),skin(j+1),c,51)

  }
  const seam=k=>q=>{
   const l=min(.945,stand[q*step%96]/perimeter[q*step%96]*.925)
   return point(q,l+(.97-l)*k)
  }
  for(let j=0;j<4;j++)band(i,seam(j/4),seam((j+1)/4),j===1&&perimeter[i*step]>174?0x9aadb9:pearl,50)
  band(i,roof(.97),roof(1,-1),0xfaf5e6,50)
  band(i,roof(1,-1),roof(1,-3.8),tint(0xe9e8de,.94-.1*cos(a)),50)
  band(i,roof(1,-3.8),roof(.962,-4.9),0x707a86)
  if(D<1600){
   bar(inside(i),inside(i+1),.54,pearl,4)
   bar(point(i,1,-3.56),point(i+1,1,-3.56),.16,0xfaf1bb,4,.16,4)
   for(let j=0;j<6;j++)bar(point(i,j/6,-.28),point(i,(j+1)/6,-.28),i%4?.168:.39,0x738ea4,4)
   if(i%3===0){
    let q=point(i,.937,-4),[u,,v]=q
    bar([u,H(u,v)-1,v],q,1.76,0xe8e3d9,7,2.41)
    for(let s of [-1,1])bar([u,q[1]-8,v],point((i+s+n)%n,.94,-2),.78,pearl,5)
   }
  }
 }
 hit(loop(n,(_,i)=>bowl(i,.924,0)),29)
 // Lake-facing sign, stepped boardwalk, planting and water basin.
 if(D>1500)return
 // The canopy truss is a rectangular grid aligned with the playing field.
 const lattice=(u,v)=>{
  let x=u*.89+v*.456,z=-u*.456+v*.89
  return P(x,z,62.52-.00073*((x-23)**2+(z-12)**2)-.000079*(x+z)**2)
 }
 for(let axis of [0,1])for(let i=-10;i<=10;i++){
  const t=i/10.6,l=(axis?109:132)*Math.sqrt(1-t*t),u=(axis?132:109)*t
  for(let j=-8;j<8;j++){
   const p=k=>axis?lattice(l*k/8,u):lattice(u,l*k/8)
   bar(p(j),p(j+1),i%3?.19:.43,0x647e96,4)
  }
 }
 const water=(a,k=1)=>{const u=32+127*cos(a)*k,v=316+112*sin(a)*k+14*cos(2*a)*k
  const [x,,z]=P(u,v,0);return [x,H(x,z)+.45,z]}
 for(let i=0;i<72;i++){
  let a=i*T/72,b=(i+1)*T/72
  for(let j=0;j<5;j++)quad(water(a,j*.2),water(b,j*.2),water(b,j*.2+.2),water(a,j*.2+.2),0x267386,8)
  quad(water(a),water(b),water(b,1.07),water(a,1.07),0xcec4af,39)
  if(i%3===0&&sin(a)<.32)tree(32+142*cos(a),316+132*sin(a)+14*cos(2*a),9+(i%5))
 }
 hit(loop(72,a=>water(a)),0,false,true)
 const [sx,,sz]=P(24,184,0),Y=H(sx,sz)-P(0,0,0)[1]
 slab(24,181,Y-.72,97,12,1.22,0xc5bca5,39)
 slab(24,186,Y+.48,71,1.5,.67,ink)
 text('SOFI STADIUM',26,186.28,Y+1.17,4.84,pearl)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)oval(...P(-5+i*1.95,186.18,Y+3.75+j*1.98),.91,.92,.34,0x14b7d2,10)
 for(let i=-5;i<=5;i++)tree(24+i*10,173,10+(i+6)%4)
 // Theatre under the tapering end of the roof
 ring(170,166,-3,48,38,18,0x475968,45,49,40)
 for(let i=0;i<3;i++)ring(170,166,14+i*1.2,50,41,.74,pearl,0,50,41,48,false)
}
export function forum({ring,hit,near,beam,text,slab}){
 hit(ring(0,0,-3,61,61,21,0x9c281f,0,61,61,60),18)
 ring(0,0,17.5,65,65,2,0xecede1,0,65,65,60)
 ring(0,0,19.5,64.8,64.8,3,0xb33e35,0,20,20,60)
 if(!near)return
 for(let i=0;i<60;i++){
  const a=i*T/60,pt=(a,h,r=64)=>[r*cos(a),r*sin(a),h]
  beam(pt(a,-1),pt(a,14),.85,pearl)
  for(let j of [-1,1])beam(pt(a,14),pt(a+j*T/120,17.6),.69,pearl)
  beam(pt(a,19.6),pt(a,22.7,20),.109,0xdb8a73)
 }
 slab(0,65,13,35,.5,6,0x9c2924)
 text('KIA FORUM',0,65.32,14.3,3.1,pearl)
}
export function dome({P,near,ring,hit,text,slab,tree}){
 hit(ring(0,0,-2,86,57,23,0x3b6479,45,92,60,48),21)
 const n=near?64:32
 const p=(i,j)=>{let t=i*T/n,a=j*PI/20;return P(95*cos(t)*cos(a),64*sin(t)*cos(a),15+30*sin(a)+6*sin(t)*cos(a))}
 for(let j=0;j<10;j++)for(let i=0;i<n;i++){
  let k=i+j*.5,a=p(k,j),b=p(k+1,j),c=p(k+.5,j+1),d=p(k-.5,j+1)
  face(a,b,c,tint(0xc1cdd5,.91+.09*sin(i*7+j)),50);face(a,c,d,tint(0xa1b0c0,1+.11*cos(i-j*4)),50)
  if(near){bar(a,c,.16,pearl,4);bar(a,d,.16,pearl,4)}
 }
 slab(0,64,13,58,.4,7,ink)
 text('INTUIT DOME',0,64.3,14.5,4,pearl)
 if(near)for(let i=-6;i<=6;i++)tree(i*13,72,12+i%3)
}
