import {atlasW,atlasH} from './panels.js?v=14'
import {resolution,heights,revision,shiftX,shiftZ} from './sunlight.js?v=14'
// GPU path for continuous full-resolution rotation. The software renderer is
// kept available for browsers without WebGL2 or after a graphics context loss.
import * as shaders from './shaders.js?v=23'
import {lensScale} from './optics.js?v=14'
export function makeRenderer(canvas,world,sky,sw,sh,noise,retail){
 const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false,preserveDrawingBuffer:true})
 if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<Math.max(sw,sh))return null
 function shader(type,src){
  let s=gl.createShader(type)
  gl.shaderSource(s,src);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  return s
 }
 function program(v,f){
  const p=gl.createProgram()
  for(const s of [shader(gl.VERTEX_SHADER,v),shader(gl.FRAGMENT_SHADER,f)]){
   gl.attachShader(p,s);gl.deleteShader(s)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  const loc={}
  for(const name of ['eye','size','rotation','focal','noiseMap','shadeMap','lightOrigin','regional','mirrored','planeY','reflectionMap','waterMix','skyMap','retailMap','lightMode','solar','sunWeights','weather','road','city','gain','grain','source','depths','lens','axis','samplesAt[0]'])loc[name]=gl.getUniformLocation(p,name)
  return {p,...loc}
 }
 const bg=program(shaders.fullScreen,shaders.landscape)
 const objects=program(shaders.vertex,shaders.surfaces)
 const blur=program(shaders.fullScreen,shaders.focusPass)
 const read=program(shaders.fullScreen,shaders.probe)
 function texture(data,w,h,format=gl.RGBA8,repeatX=false,repeatY=false){
  const tex=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,tex)
  const depth=format===gl.DEPTH_COMPONENT24
  for(let i of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,i,depth?gl.NEAREST:gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeatX?gl.REPEAT:gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeatY?gl.REPEAT:gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D,0,format,w,h,0,depth?gl.DEPTH_COMPONENT:format===gl.R8?gl.RED:gl.RGBA,depth?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,data)
  return tex
 }
 function target(w,h,withDepth=false){
  const tex=texture(null,w,h),fb=gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
  const depth=withDepth?texture(null,w,h,gl.DEPTH_COMPONENT24):null
  if(depth)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0)
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer unavailable')
  return {fb,tex,depth}
 }
 function release(t){
  if(!t)return
  gl.deleteFramebuffer(t.fb);gl.deleteTexture(t.tex);if(t.depth)gl.deleteTexture(t.depth)
 }
 function bind(location,index,tex){
  gl.activeTexture(gl.TEXTURE0+index)
  gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.uniform1i(location,index)
 }
 function quad(frame){
  gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 const skyTex=texture(new Uint8Array(sky.buffer),sw,sh,gl.RGBA8,true)
 const atlas=texture(new Uint8Array(retail.buffer),retail.length>1?atlasW:1,retail.length>1?atlasH:1)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,3)
 const noiseTex=texture(Uint8Array.from(noise,x=>x*255),512,512,gl.R8,true,true)
 const shadow=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,shadow)
 for(let key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,1,1,0,gl.RED,gl.FLOAT,null)
 let shadowRevision=-1
 const probeBuffer=target(8,1)
 const vao=gl.createVertexArray()
 gl.bindVertexArray(vao)
 const vbo=gl.createBuffer()
 let count,tiles=[]
 function upload(){
  count=0
  for(const b of world.values())count+=b.cols.length*3
  const bytes=new ArrayBuffer(count*16),coords=new Float32Array(bytes),colors=new Uint32Array(bytes)
  let k=0
  const groups=new Map()
  // Group by spatial tile to cull whole neighbourhoods outside the lens.
  // This uses the same detail level and resolution at rest and in motion.
  for(const b of world.values()){
   const id=Math.floor(b.center[0]/27)*8192+Math.floor(b.center[2]/27)
   if(!groups.has(id))groups.set(id,[])
   groups.get(id).push(b)
  }
  tiles=[]
  for(const group of groups.values()){
   const lo=[1e6,1e6,1e6],hi=[-1e6,-1e6,-1e6],start=k/4
   for(const b of group){
    for(let d=0;d<3;d++){
     lo[d]=Math.min(lo[d],b.l[d]);hi[d]=Math.max(hi[d],b.h[d])
    }
   for(let i=0,j=0;i<b.cols.length;i++){
    const c=b.cols[i],rgba=(c&0xff00ff00)|((c&255)<<16)|((c>>16)&255)
    for(let n=0;n<3;n++){
     coords[k++]=b.verts[j++];coords[k++]=b.verts[j++];coords[k++]=b.verts[j++];colors[k++]=rgba
    }
   }
  }
   const mid=lo.map((v,i)=>(v+hi[i])*.5),r=Math.hypot(...lo.map((v,i)=>mid[i]-v))
   tiles.push({start,n:k/4-start,x:mid[0],y:mid[1],z:mid[2],r})
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bytes),gl.STATIC_DRAW)
 }
 upload()
 gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1)
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,0)
 gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,16,12)
 gl.bindVertexArray(null)
 gl.disable(gl.DITHER)
 gl.depthFunc(gl.LEQUAL)
 let scene,scratch,soft,reflected,w,h
 // One reusable stream, separate from the immutable city VBO. Upload it only
 // once per frame, even when the view has a reflection pass.
 const movingVAO=gl.createVertexArray(),stream=gl.createBuffer()
 let data,xyz,rgba,bytes
 gl.bindVertexArray(movingVAO)
 gl.bindBuffer(gl.ARRAY_BUFFER,stream)
 gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1)
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,0)
 gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,true,16,12)
 gl.bindVertexArray(null)
 function uploadMotion({verts,cols}){
  const size=cols.length*48
  gl.bindBuffer(gl.ARRAY_BUFFER,stream)
  if(!data||size>data.byteLength){
   data=new ArrayBuffer(2**Math.ceil(Math.log2(size)))
   xyz=new Float32Array(data);rgba=new Uint32Array(data);bytes=new Uint8Array(data)
   gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW)
  }
  for(let i=0,k=0,j=0;i<cols.length;i++){
   const col=cols[i],color=(col&0xff00ff00)|((col&255)<<16)|((col>>16)&255)
   for(let p=0;p<3;p++){
    xyz[k++]=verts[j++];xyz[k++]=verts[j++];xyz[k++]=verts[j++];rgba[k++]=color
   }
  }
  gl.bufferSubData(gl.ARRAY_BUFFER,0,bytes,0,size)
 }
 function draw(c,view,ev,actors){
  if(gl.isContextLost())throw Error('WebGL context lost')
  if(actors)uploadMotion(actors)
  const {W,H,F,sw,cw,sp,cp}=view,E=c.metro&&c.env
  if(w!==W||h!==H){
   release(scene);release(scratch);release(soft);release(reflected);reflected=soft=null
   w=canvas.width=W;h=canvas.height=H
   scene=target(w,h,true);scratch=target(w,h)
  }
  // Mirror only the local planar water bodies. Keep this second pass out
  // of street views and flight over the rest of either city.
  const planeY=c.metro?(Math.hypot(c.x-3821,c.z+8812)<357?36.45:
   Math.hypot(c.x+28101,c.z+14775)<202?4.35:Math.hypot(c.x-11015,c.z-4760)<255?115.68:0):2.058
  const useReflect=c.city&&(c.metro?planeY>0&&c.y>planeY&&c.y-planeY<185:(Math.hypot(c.x-65,c.z+46)<42||Math.hypot(c.x+25,c.z-81)<39||(c.x>46&&Math.abs(c.z-81)<23)))
  const factor=.42
  if(useReflect&&!reflected)reflected=target(Math.ceil(w*factor),Math.ceil(h*factor),true)
  const fx=w/(2*F),fy=h/(2*F),rx=Math.hypot(1,fx),ry=Math.hypot(1,fy)
  gl.enable(gl.DEPTH_TEST)
  for(let pass=useReflect?1:0;pass>=0;pass--){
  const dest=pass?reflected:scene,tw=pass?Math.ceil(w*factor):w,th=pass?Math.ceil(h*factor):h
  gl.viewport(0,0,tw,th)
  gl.bindFramebuffer(gl.FRAMEBUFFER,dest.fb)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  for(let p of [bg,objects]){
   gl.useProgram(p.p)
   gl.uniform2f(p.size,tw,th);gl.uniform1f(p.focal,F*tw/w)
   gl.uniform1i(p.mirrored,pass);gl.uniform1i(p.regional,c.metro?1:0);gl.uniform2f(p.lightOrigin,shiftX,shiftZ)
   gl.uniform1f(p.planeY,planeY)
   gl.uniform4f(p.sunWeights,E?E.day:-1,E?.gold||0,E?.blue||0,E?.night||0)
   gl.uniform4f(p.weather,E?.cloud||0,E?.fog||0,E?.flash||0,E?.rain||0)
   gl.uniform4f(p.solar,E?.sunX||0,E?.sunY||0,E?.lamp||0,E?.drift||0)
   gl.uniform1f(p.waterMix,useReflect&&!pass?1:0)
   bind(p.reflectionMap,4,useReflect&&!pass?reflected.tex:noiseTex)
   gl.uniform3f(p.eye,c.x,c.y,c.z);gl.uniform4f(p.rotation,sw,cw,sp,cp)
   gl.uniform1i(p.lightMode,c.light);gl.uniform1i(p.city,c.city?(c.oceanSun?2:1):0)
   gl.uniform1f(p.gain,Math.min(7,Math.max(.05,2**(.49*ev))))
   gl.uniform1f(p.grain,5*Math.sqrt(Math.max(0,c.iso/100-1)))
   if(p===objects)bind(p.retailMap,2,atlas)
   bind(p.noiseMap,0,noiseTex)
   bind(p.shadeMap,3,shadow)
   if(c.city&&heights&&shadowRevision!==revision){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,resolution,resolution,0,gl.RED,gl.FLOAT,heights)
    shadowRevision=revision
   }
   bind(p.skyMap,1,skyTex)
   if(p===bg)quad(dest.fb)
   else{
    gl.bindVertexArray(vao)
    let start=0,n=0
    for(let t of tiles){
     const x=t.x-c.x,y=(pass?2*planeY-t.y:t.y)-c.y,z=t.z-c.z,r=t.r
     const a=x*sw+z*cw,d=a*cp+y*sp
     if(d< -r||Math.abs(x*cw-z*sw)>d*fx+rx*r||Math.abs(y*cp-a*sp)>d*fy+ry*r)continue
     if(n&&start+n!==t.start){gl.drawArrays(gl.TRIANGLES,start,n);n=0}
     if(!n)start=t.start
     n+=t.n
    }
    if(n)gl.drawArrays(gl.TRIANGLES,start,n)
    if(actors){
     gl.bindVertexArray(movingVAO)
     gl.drawArrays(gl.TRIANGLES,0,actors.cols.length*3)
    }
    gl.bindVertexArray(null)
   }
  }
  }
  gl.disable(gl.DEPTH_TEST)
  gl.useProgram(blur.p)
  gl.uniform2f(blur.size,w,h)
  const scale=lensScale(c,F),strong=scale*Math.max(1,1/c.focus)>9
  gl.uniform3f(blur.lens,scale,1/c.focus,Math.max(w,h)*.046)
  bind(blur.depths,1,scene.depth)
  function filter(tex,dest,x,y){
   gl.uniform3f(blur.road,tex===scene.tex&&E?E.wet:0,.5-sp*F/(h*Math.max(.01,cp)),E?.lamp||0)
   bind(blur.source,0,tex);gl.uniform2f(blur.axis,x,y);quad(dest)
  }
  // Pre-filter wide circles before the large-spaced gather to suppress
  // repeating edges in the far background of a wide-open telephoto shot.
  if(strong){
   if(!soft){soft=target(w,h);bind(blur.depths,1,scene.depth)}
   filter(scene.tex,scratch.fb,-1,0)
   filter(scratch.tex,soft.fb,0,-1)
  }
  filter(strong?soft.tex:scene.tex,scratch.fb,1,0)
  filter(scratch.tex,null,0,1)
 }
 const locations=new Float32Array(16),distances=new Uint8Array(32)
 function probe(points){
  const n=points.length
  if(!n)return []
  for(let i=0;i<n;i++){locations[i*2]=points[i][0];locations[i*2+1]=1-points[i][1]}
  gl.viewport(0,0,8,1)
  gl.useProgram(read.p)
  bind(read.depths,0,scene.depth)
  gl.uniform2fv(read['samplesAt[0]'],locations)
  quad(probeBuffer.fb)
  gl.readPixels(0,0,n,1,gl.RGBA,gl.UNSIGNED_BYTE,distances)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  return points.map((p,i)=>{let j=i*4;return (distances[j]+distances[j+1]*256+distances[j+2]*65536)/1000})
 }
 if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL setup failed')
 return {draw,probe,upload}
}
