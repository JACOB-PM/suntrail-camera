// Inverse scene depth is in metres, focal length is in mm. The projected
// circle of confusion scales with the resolution of the current viewport.
// A modest visual gain keeps changes legible on a small phone screen.
export function lensScale(c,projection) {
 const f=c.focal*.001
 return .82*projection*f/(c.a*Math.max(.2,1-f/c.focus))
}
export function radius(scale,invFocus,invDepth,limit) {
 const size=scale*Math.abs(invDepth-invFocus)
 // Smooth upper bound for the rare case of a very close object at 200 mm.
 return size<limit*.6?size:limit*(1-.4/(1+(size/limit-.6)*2.5))
}

let sizes=new Float32Array(0),prefix=new Float64Array(0)

// Fractional, spatially varying box filter. Integrate in place, one scanline
// at a time. Pixel boundaries are sampled continuously. Keep separate sums
// for the two sides of the focal plane to avoid foreground colour leaking
// into distant objects. A focused area is never replaced by a blurred one.
function sweep(pix,w,h,vertical,kernel,rows) {
 const line=vertical?h:w,count=vertical?w:h,step=vertical?w:1
 const sums=prefix
 for(let k=0;k<count;k++){
  if(!rows[k])continue
  const start=vertical?k:k*w
  let r=0,g=0,b=0,n=0,fr=0,fg=0,fb=0,fn=0,active=0
  for(let x=0,i=start,j=8;x<line;x++,i+=step,j+=8){
   const s=sizes[i],a=Math.abs(s),v=pix[i]
   const wt=Math.min(1,.08+.32*a)
   if(a>.5)active=1
   if(s>0){
    r+=(v&255)*wt;g+=((v>>8)&255)*wt;b+=((v>>16)&255)*wt;n+=wt
   }else{
    fr+=(v&255)*wt;fg+=((v>>8)&255)*wt;fb+=((v>>16)&255)*wt;fn+=wt
   }
   sums[j]=r;sums[j+1]=g;sums[j+2]=b;sums[j+3]=n
   sums[j+4]=fr;sums[j+5]=fg;sums[j+6]=fb;sums[j+7]=fn
  }
  if(!active)continue
  for(let x=0,i=start;x<line;x++,i+=step){
   const s=sizes[i],a=Math.abs(s)
   if(a<=.5)continue
   // A fractional expansion around one pixel avoids jumps between f-stops.
   const ext=kernel*(a-.5)*Math.min(1,a*.56)
   const left=Math.max(0,x-ext),right=Math.min(line,x+1+ext)
   let l=left|0,u=Math.min(line-1,right|0)
   const ll=left-l,rr=right-u,offset=s>0?0:4
   l=l*8+offset;u=u*8+offset
   const denom=sums[u+3]+rr*(sums[u+11]-sums[u+3])-sums[l+3]-ll*(sums[l+11]-sums[l+3])
   const scale=1/denom
   const rv=(sums[u]+rr*(sums[u+8]-sums[u])-sums[l]-ll*(sums[l+8]-sums[l]))*scale
   const gv=(sums[u+1]+rr*(sums[u+9]-sums[u+1])-sums[l+1]-ll*(sums[l+9]-sums[l+1]))*scale
   const bv=(sums[u+2]+rr*(sums[u+10]-sums[u+2])-sums[l+2]-ll*(sums[l+10]-sums[l+2]))*scale
   pix[i]=0xff000000|((bv+.5)<<16)|((gv+.5)<<8)|(rv+.5)
  }
 }
}
export function defocus(img,c,{W,H,F,depth},moving=false) {
 const count=W*H,limit=Math.max(W,H)*.046,invFocus=1/c.focus
 const scale=lensScale(c,F)
 if(sizes.length<count)sizes=new Float32Array(count)
 if(prefix.length<(Math.max(W,H)+1)*8)prefix=new Float64Array((Math.max(W,H)+1)*8)
 const rows=new Uint8Array(H),columns=new Uint8Array(W)
 let largest=0
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
  const a=radius(scale,invFocus,depth[i],limit)
  if(a>.5)rows[y]=columns[x]=1
  if(a>largest)largest=a
  sizes[i]=depth[i]>invFocus?a:-a
 }
 if(largest<=.5)return
 const pixels=new Uint32Array(img.data.buffer,img.data.byteOffset,count)
 // Two different widths give a soft, rounded profile at full resolution.
 // The moving preview uses one cheaper pass when defocus is visible.
 if(moving&&largest<1.35)return
 const passes=moving?[.74]:[.64,.48]
 for(const s of passes){
  sweep(pixels,W,H,false,s,rows)
  sweep(pixels,W,H,true,s,columns)
 }
}
