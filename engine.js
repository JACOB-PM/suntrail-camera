import {atlasW,atlasH,tile} from './panels.js?v=14'
let retail=new Uint32Array([0xff53504a])
import {resetLight,makeLight} from './sunlight.js?v=14'
import {rebuildAirspace} from './airspace.js?v=14'
import {cityColor} from './citylight.js?v=23'
// Perspective software renderer. X right, Y up, Z forward. Inverse depth also drives focus.
import {projection} from './camera.js?v=14'
import {makeRenderer} from './accelerator.js?v=23'
const {sin,cos,tan,atan2,sqrt,abs,max,min,round,floor,PI}=Math
export const clamp=(v,l=0,h=1)=>min(h,max(l,v))
export const mix=(a,b,t)=>a+(b-a)*t
export function blend(a,b,t){return (mix(a>>16&255,b>>16&255,t)<<16)|(mix(a>>8&255,b>>8&255,t)<<8)|mix(a&255,b&255,t)}
export function tint(c,v){return min(255,(c>>16&255)*v)<<16|min(255,(c>>8&255)*v)<<8|min(255,(c&255)*v)}
let seed=319
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
const noise=new Float32Array(512*512)
for(let i=0;i<noise.length;i++)noise[i]=rand()
export function value(x,y){let X=floor(x),Y=floor(y),j=(Y&511)<<9,k=((Y+1)&511)<<9,u=X&511,v=(X+1)&511
return mix(mix(noise[j+u],noise[j+v],x-X),mix(noise[k+u],noise[k+v],x-X),y-Y)}
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const mul=(a,r)=>[a[0]*r,a[1]*r,a[2]*r]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const unit=a=>mul(a,1/(Math.hypot(...a)||1))
const batches=new Map()
let backdrop=null
let regional=null
let tris=0,lod=0
export function level(v){lod=v}
let towerScale=false;export function beginTower(){towerScale=true}export function endTower(){towerScale=false}
function scaleTower(a){return [7.38+(a[0]-7.38)*.826,8.6+(a[1]-8.6)*.807,35+(a[2]-35)*.826]}
export function face(a,b,c,col,kind=0){
 if(towerScale){a=scaleTower(a);b=scaleTower(b);c=scaleTower(c)}
 let key
 if(regional){
  // Detail stays identical. Group distant terrain for fewer worker transfers and draw calls.
  const range=max(abs(a[0]-regional.x),abs(a[2]-regional.z))
  const step=range<530?80:range<2048?192:range<6144?768:2048
  key=step*10000000+floor(a[0]/step)*8192+floor(a[2]/step)
 }else key=lod*20000000+((a[0]/6|0)+2048)*4096+(a[2]/6|0)
 let bucket=batches.get(key)
 if(!bucket){bucket={lod,verts:[],cols:[],l:[1e6,1e6,1e6],h:[-1e6,-1e6,-1e6]};batches.set(key,bucket)}
 let {l,h,verts,cols}=bucket
 for(let i=0;i<3;i++){l[i]=min(l[i],a[i],b[i],c[i]);h[i]=max(h[i],a[i],b[i],c[i])}
 verts.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);cols.push(col|(kind<<24));tris++
}
export function quad(a,b,c,d,col,kind=0){face(a,b,c,col,kind);face(a,c,d,col,kind)}
const sceneSeed=seed
export function clearWorld(zone=null){backdrop=null;regional=zone;resetLight();batches.clear();seed=sceneSeed;lod=tris=0;towerScale=false}
export function finish(){
 for(let b of batches.values()){b.verts=new Float32Array(b.verts);b.cols=new Uint32Array(b.cols);
 b.center=mul(add(b.l,b.h),.5);b.rad=Math.hypot(...sub(b.h,b.l))*.5}
 if(!regional)rebuildAirspace(batches)
 if(gpu)gpu.upload()
 return tris
}
// Swap the worker-built geometry once each cell is complete.
export function adoptWorld(frame){
 clearWorld(frame.anchor)
 for(let i=0;i<frame.mesh.length;i++)batches.set(i,frame.mesh[i])
 if(gpu)gpu.upload()
}
export function seedAt(k){seed=k|0}
let W,H,F,X,Y,Z,sw,cw,sp,cp,ox,oy,pix,depth,sky,skyw,skyh,img,light,ctx
let city=false,gpu=null,softwareW,softwareH
export function enableGPU(canvas){
 try{gpu=makeRenderer(canvas,batches,sky,skyw,skyh,noise,retail)}
 catch(e){gpu=null;console.warn('Using canvas rendering',e)}
 return !!gpu
}
export function disableGPU(){gpu=null}
export function pickMany(points){return gpu?gpu.probe(points):points.map(p=>pick(...p))}
export async function load(){
 const signs=new Image()
 signs.src='./retail.webp?v=14'
 const ready=signs.decode().then(()=>true,()=>false)
 let tex=new Image()
 tex.src='./sky.jpg';await tex.decode();skyw=tex.width;skyh=tex.height
 let c=document.createElement("canvas");c.width=skyw;c.height=skyh
 let ct=c.getContext('2d');ct.drawImage(tex,0,0)
 sky=new Uint32Array(ct.getImageData(0,0,skyw,skyh).data.buffer)
 if(await ready&&signs.width===atlasW&&signs.height===atlasH){
  c.width=atlasW;c.height=atlasH;ct.drawImage(signs,0,0)
  retail=new Uint32Array(ct.getImageData(0,0,atlasW,atlasH).data.buffer)
 }

}
const sea=0x2074ac, shallow=0x40d6c9
// Linear filtering keeps the environment continuous at telephoto lengths.
function skyLerp(a,b,k) {
 const d=256-k
 const rb=(((a&0xff00ff)*d+(b&0xff00ff)*k)>>>8)&0xff00ff
 const g=(((a&0xff00)*d+(b&0xff00)*k)>>>8)&0xff00
 return 0xff000000|rb|g
}
function background(drift=0){
 // Project a spherical environment, using short spans for sub-pixel angular interpolation.
 let den=skyw/(PI*2),denY=(skyh-1)/(PI/2),ang=atan2(sw,cw)+drift*2*PI
 for(let y=0;y<H;y++){
  let u=(oy-y)/F,dy=sp+cp*u,dz=cp-sp*u,idx=y*W
  if(dy>=0){
   let rx=-ox/F,tx=den*(ang+atan2(rx,dz))+skyw/2,ty=skyh-1-denY*atan2(dy,sqrt(rx*rx+dz*dz))
   for(let x=0;x<W;x+=12){
    let t=rx+12/F,ex=den*(ang+atan2(t,dz))+skyw/2,ey=skyh-1-denY*atan2(dy,sqrt(t*t+dz*dz)),dx=(ex-tx)/12,dyy=(ey-ty)/12
    if(dx>skyw/24)dx-=skyw/12
    else if(dx<-skyw/24)dx+=skyw/12
    for(let j=0;j<12&&x+j<W;j++){
     if(depth[idx+x+j]>0){tx+=dx;ty+=dyy;continue}
     let xi=floor(tx),yi=ty|0,dxi=(tx-xi)*256|0,dyi=(ty-yi)*256|0
     if(xi<0)xi+=skyw;while(xi>=skyw)xi-=skyw
     const nx=xi+1===skyw?0:xi+1,u=yi*skyw,v=yi===skyh-1?u:u+skyw
     pix[idx+x+j]=skyLerp(skyLerp(sky[u+xi],sky[u+nx],dxi),skyLerp(sky[v+xi],sky[v+nx],dxi),dyi)
     tx+=dx;ty+=dyy
    }
    rx=t;tx=ex;ty=ey
   }
  }else{
   let D=-Y/dy,d=1/D,wx=X+D*(dz*sw-ox/F*cw),wz=Z+D*(dz*cw+ox/F*sw)
   let ds=D/F,dx=ds*cw,dz1=-ds*sw
   let t=clamp(1-(D-18)/82),haze=clamp((D-155)/1300,0,.57)
   let base=blend(blend(sea,shallow,t*t),0xb3e3ee,haze),r=base>>16&255,g=base>>8&255,b=base&255
   let row=noise[y&511]*.04, glare=clamp(1-abs((-sw-.29)*1.3))
   for(let x=0;x<W;x++,wx+=dx,wz+=dz1){
    if(depth[idx+x]>d)continue
    let nx=wx*.072,ny=wz*.082
    let a=(value(nx,ny)-.48)*.46+(value(wx*.24,wz*1.85)-.5)*.17+row
    let wv=value(wx*1.4,wz*16),e=noise[((y*27&511)<<9)+((x*.22)|0)%512]
    let spec=clamp((wv*.5+e*.5-.78)*12)*clamp((180-D)/60)
    let shine=clamp(1-abs((x-ox)/F+.36+sw)*3)*glare
    let v=(a*92+(wv-.5)*20)*(1-haze)+spec*(125+shine*180)+shine*18
    pix[idx+x]=min(255,r+v*1.23+4)|min(255,g+v)<<8|min(255,b+v*.86)<<16|0xff000000
    depth[idx+x]=d
   }
  }
 }
}
// Scan-convert flat-shaded triangles with top-left fill convention.
function raster(x0,y0,d0,x1,y1,d1,x2,y2,d2,color){
 if((x0<0&&x1<0&&x2<0)||(x0>=W&&x1>=W&&x2>=W))return
 let k
 if(y1<y0){k=y1;y1=y0;y0=k;k=x1;x1=x0;x0=k;k=d1;d1=d0;d0=k}
 if(y2<y0){k=y2;y2=y0;y0=k;k=x2;x2=x0;x0=k;k=d2;d2=d0;d0=k}
 if(y2<y1){k=y2;y2=y1;y1=k;k=x2;x2=x1;x1=k;k=d2;d2=d1;d1=k}
 let start=max(0,Math.ceil(y0)),end=min(H,Math.ceil(y2))
 if(end<=start)return
 let height=y2-y0,s0=(x2-x0)/height,zs=(d2-d0)/height
 let mid=x1-x0-(y1-y0)*s0
 if(abs(mid)<.00001)return
 let zx=(d1-d0-(y1-y0)*zs)/mid
 let s1=(x1-x0)/(y1-y0),s2=(x2-x1)/(y2-y1)
 for(let y=start;y<end;y++){
  let xl=x0+(y-y0)*s0,xr=y<y1?x0+(y-y0)*s1:x1+(y-y1)*s2
  let x=max(0,Math.ceil(min(xl,xr))),lim=min(W,Math.ceil(max(xl,xr)))
  let z=d0+(y-y0)*zs+(x-xl)*zx
  for(let p=y*W+x,q=y*W+lim;p<q;p++,z+=zx){
   if(z>depth[p]){depth[p]=z;pix[p]=color}
  }
 }
}
const near=.065
function clipTri(a,b,c,col){
 let pts=[],v=[a,b,c]
 for(let i=0;i<3;i++){
  let s=v[i],e=v[(i+1)%3]
  if(s[2]>=near)pts.push(s)
  if((s[2]<near)!=(e[2]<near)){let t=(near-s[2])/(e[2]-s[2]);pts.push([mix(s[0],e[0],t),mix(s[1],e[1],t),near])}
 }
 let m=pts.map(v=>[ox+F*v[0]/v[2],oy-F*v[1]/v[2],1/v[2]])
 for(let i=2;i<m.length;i++)raster(...m[0],...m[i-1],...m[i],col)
}
export function project(x,y,z){
 x-=X;y-=Y;z-=Z
 let a=x*sw+z*cw,b=x*cw-z*sw,d=a*cp+y*sp
 return [ox+b*F/d,oy-(y*cp-a*sp)*F/d,d]
}
// Clip in camera space before perspective division, including both UV attributes.
function printFace(kind,id,verts){
 const [tx,ty,w,h]=tile(id),pts=[]
 for(let i=0;i<3;i++){
  const a=verts[i],b=verts[(i+1)%3]
  if(a[2]>=near)pts.push(a)
  if((a[2]<near)!=(b[2]<near))pts.push(a.map((v,k)=>mix(v,b[k],(near-a[2])/(b[2]-a[2]))))
 }
 const screen=pts.map(([x,y,z,u,v])=>[ox+F*x/z,oy-F*y/z,1/z,u/z,v/z])
 for(let i=2;i<screen.length;i++){
  const A=screen[0],B=screen[i-1],C=screen[i],dx=B[0]-A[0],dy=B[1]-A[1],ex=C[0]-A[0],ey=C[1]-A[1],det=dx*ey-dy*ex
  if(abs(det)<.0001)continue
  const l=max(0,Math.ceil(min(A[0],B[0],C[0]))),r=min(W-1,floor(max(A[0],B[0],C[0])))
  const t=max(0,Math.ceil(min(A[1],B[1],C[1]))),b=min(H-1,floor(max(A[1],B[1],C[1])))
  for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
   const j=((x-A[0])*ey-(y-A[1])*ex)/det,k=((y-A[1])*dx-(x-A[0])*dy)/det,q=1-j-k
   if(min(j,k,q)<-1e-6)continue
   const z=q*A[2]+j*B[2]+k*C[2],p=y*W+x
   if(z<=depth[p])continue
   const u=tx+1.5+(w-3)*(q*A[3]+j*B[3]+k*C[3])/z,v=ty+1.5+(h-3)*(q*A[4]+j*B[4]+k*C[4])/z
   const a=floor(u),b=floor(v),o=a+atlasW*b,du=(u-a)*256|0
   pix[p]=skyLerp(skyLerp(retail[o],retail[o+1],du),skyLerp(retail[o+atlasW],retail[o+atlasW+1],du),(v-b)*256|0)&0xffffff|0xfb000000
   depth[p]=z
  }
 }
}
function mesh(mirror=false,actors=null){
 const fx=ox/F,fy=oy/F,rx=sqrt(1+fx*fx),ry=sqrt(1+fy*fy)
 for(let b of actors?[actors]:batches.values()){
  let cx=b.center[0]-X,cy=b.center[1]-Y,cz=b.center[2]-Z,ca=cx*sw+cz*cw,dist=ca*cp+cy*sp,r=b.rad
  if(dist<-r||abs(cx*cw-cz*sw)>dist*fx+r*rx||abs(cy*cp-ca*sp)>dist*fy+r*ry)continue
  if(mirror&&(b.h[1]<2.1||dist>112+r))continue
  let vs=b.verts,cols=b.cols
  for(let i=0,k=0;i<vs.length;i+=9,k++){
   if(mirror&&max(vs[i+1],vs[i+4],vs[i+7])<2.1)continue
   let x=vs[i]-X,y=vs[i+1]-Y,z=vs[i+2]-Z,h=x*sw+z*cw,d0=h*cp+y*sp
   let a=x*cw-z*sw,l=y*cp-h*sp
   x=vs[i+3]-X;y=vs[i+4]-Y;z=vs[i+5]-Z;h=x*sw+z*cw
   let d1=h*cp+y*sp,b1=x*cw-z*sw,m=y*cp-h*sp
   x=vs[i+6]-X;y=vs[i+7]-Y;z=vs[i+8]-Z;h=x*sw+z*cw
   let d2=h*cp+y*sp,c=x*cw-z*sw,n=y*cp-h*sp
   if(d0<=near&&d1<=near&&d2<=near)continue
   if((a>d0*fx&&b1>d1*fx&&c>d2*fx)||(a<-d0*fx&&b1<-d1*fx&&c<-d2*fx)||(l>fy*d0&&m>fy*d1&&n>fy*d2)||(l<-fy*d0&&m<-fy*d1&&n<-fy*d2))continue
   let color=cols[k],kind=color>>>24
   if(kind===64||kind===65){
    if(retail.length>1){
     printFace(kind,color&255,[[a,l,d0,0,1],[b1,m,d1,1,65-kind],[c,n,d2,65-kind,0]])
     continue
    }
    color=0x635e54;kind=0
   }
   if(!city&&d0>29&&!kind)color=blend(color,0xbde4ec,clamp((d0-29)*.0026,0,.76))
   let col=(color&255)<<16|(color&65280)|(color>>16&255)|((255-kind)<<24)
   if(d0<near||d1<near||d2<near){clipTri([a,l,d0],[b1,m,d1],[c,n,d2],col);continue}
   let za=1/d0,zb=1/d1,zc=1/d2
   raster(ox+a*F*za,oy-l*F*za,za,ox+b1*F*zb,oy-m*F*zb,zb,ox+c*F*zc,oy-n*F*zc,zc,col)
  }
 }
}
function surface(){
 for(let y=0,i=0;y<H;y++){
  let v=(oy-y)/F,h=cp-v*sp
  for(let x=0;x<W;x++,i++){
   let c=pix[i],kind=255-(c>>>24)
   if(!kind)continue
   let d=1/depth[i],u=(x-ox)/F,wx=X+d*(u*cw+h*sw),wz=Z+d*(h*cw-u*sw)
   let v1=value(wx*1.4,wz*1.4),v2=value(wx*5,wz*5),v3=value(wx*25,wz*25)
   let g=(v1-.5)*.18+(v2-.5)*.1+(v3-.5)*.16
   if(kind===2)g*=1.7
   if(kind===3)g=(value(wx*5,wz*5)-.5)*.06+(.5-v3)*.08
   let mul=1+g
   pix[i]=min(255,(c&255)*mul)|min(255,(c>>8&255)*mul)<<8|min(255,(c>>16&255)*mul)<<16|0xff000000
  }
 }
}
// For software-only devices draw an upside-down second view only when
// there is a visible expanse of water. The main depth buffer stays exact.
let mirrorPixels,mirrorDepth
function reflectedView(cam){
 let hits=0
 for(let j=0;j<pix.length&&hits<6;j+=113)if((pix[j]>>>24)===247)hits++
 if(hits<6)return null
 const saved=view(),eyeY=Y
 try{
  const scale=min(.5,680/max(W,H))
  W=Math.ceil(saved.W*scale);H=Math.ceil(saved.H*scale)
  ox=W*.5;oy=H*.5;F*=scale
  Y=4.116-eyeY;sp=-sp
  if(mirrorPixels?.length!==W*H){
   mirrorPixels=new Uint32Array(W*H);mirrorDepth=new Float32Array(W*H)
  }else mirrorDepth.fill(0)
  pix=mirrorPixels;depth=mirrorDepth
  mesh(true);background()
  cityColor(view(),{...cam,y:Y},noise)
  return {pix,w:W,h:H}
 }finally{
  Y=eyeY
  ;({W,H,F,ox,oy,pix,depth,sp}=saved)
 }
}
export function releaseBackdrop(){backdrop=null}
export function render(w,h,cam,ev,actors=null,stationary=true,integrating=false){
 city=!!cam.city;if(city)makeLight(batches,cam.light,regional);W=w;H=h;F=projection(W,H,cam.focal)
 ox=W*.5;oy=H*.5;X=cam.x;Y=cam.y;Z=cam.z;sw=sin(cam.yaw);cw=cos(cam.yaw);sp=sin(cam.pitch);cp=cos(cam.pitch)
 if(gpu){
  try{gpu.draw(cam,view(),ev,actors);return true}
  catch(error){console.warn('Switching to software rendering',error);gpu=null}
 }
 if(w!==softwareW||h!==softwareH){
  softwareW=w;softwareH=h;pix=new Uint32Array(w*h);depth=new Float32Array(w*h)
 }else depth.fill(0)
 // Reuse the lit static colour and depth on a stationary software view.
 // Depth testing then identifies just the pixels covered by moving objects.
 // A photo borrows this cache only for the duration of the exposure.
 if((actors||integrating)&&stationary&&cam.metro&&(integrating||W*H<=1200000)){
  const key=[W,H,F,X,Y,Z,cam.yaw,cam.pitch,cam.light,cam.oceanSun,cam.env?.key].join()
  if(backdrop?.key!==key){
   mesh();background(cam.env?.drift);cityColor(view(),cam,noise,null)
   if(backdrop?.pix.length===pix.length){
    backdrop.key=key;backdrop.pix.set(pix);backdrop.depth.set(depth)
   }else backdrop={key,pix:pix.slice(),depth:depth.slice()}
  }else{pix.set(backdrop.pix);depth.set(backdrop.depth)}
  if(actors)mesh(false,actors)
  cityColor(view(),cam,noise,null,backdrop.depth)
 }else{
  if(!actors||!stationary)backdrop=null
  mesh();if(actors)mesh(false,actors);background(cam.metro?cam.env?.drift:0)
  if(city)cityColor(view(),cam,noise,cam.metro?null:reflectedView(cam))
  else surface()
 }
 return false
}
export function pick(x,y){if(gpu)return gpu.probe([[x,y]])[0];return min(200,1/(depth[clamp(y*H|0,0,H-1)*W+clamp(x*W|0,0,W-1)]||.005))}
export function view(){return {W,H,F,depth,pix,ox,oy,sw,cw,sp,cp}}

// The offline atlas pass shares the in-game geometry. No external tiles.
export function visitScene(visit){for(const batch of batches.values())visit(batch)}
