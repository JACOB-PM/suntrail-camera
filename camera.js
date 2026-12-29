// Rectilinear lens. Fit the long edge of a 36 mm sensor in either orientation.
export const lenses = [13,14,16,18,20,24,28,35,40,50,60,70,85,100,120,135,150,165,180,200]
export const projection=(w,h,mm)=>Math.max(w,h)*mm/36
export const angleOfView=mm=>2*Math.atan(18/mm)*180/Math.PI
export function homeAngles(w,h){
 const portrait=w<h
 // Reserve space for the top of the lighthouse on a shallow landscape screen.
 const pitch=portrait ? .033 : -.012+Math.max(0,.302-Math.atan(.456*h/w))
 return [portrait ? .108 : 0,pitch]
}
export function previewSize(w,h,hd,photo=false){
 const cap=photo?2160:hd?1800:1080
 const factor=Math.min(photo?3:hd?2.5:1.55,cap/Math.max(w,h))
 return [Math.max(1,Math.round(factor*w)),Math.max(1,Math.round(factor*h))]
}
// Map travel in CSS pixels to angular increments. Slow, short corrections
// should stay precise even when the platform combines several input events.
function integratedDrag(distance) {
 // Integral of the gain curve. A 100 px swipe produces the same horizontal
 // motion whether the device delivers it as one event or a hundred.
 if(distance>=66)return distance-21.78
 const t=distance/66
 return distance*(.34+.66*t*t*(1-.5*t))
}
export function panDelta(cam,w,h,sx,sy,dx,dy,precision,rate) {
 const F=projection(w,h,cam.focal)
 const from=Math.hypot(sx,sy),to=Math.hypot(sx+dx,sy+dy)
 const t=Math.min(1,(from+to)/132)
 const gain=Math.abs(to-from)>.0001 ?
   (integratedDrag(to)-integratedDrag(from))/(to-from) : .34+.66*t*t*(3-2*t)
 const scale=rate*(precision ? .16 : gain)/F
 return [-dx*scale/Math.max(.6,Math.cos(cam.pitch)),dy*scale]
}

// Only a manually selected point anchors the zoom. Solve the camera rotation
// for the new focal length, without moving the camera or cropping the image.
export function zoomOnPoint(cam,point,mm) {
 const x=point[0]-cam.x,y=point[1]-cam.y,z=point[2]-cam.z
 const h=Math.hypot(x,z),az=Math.atan2(x,z),delta=az-cam.yaw
 const along=h*Math.cos(delta),near=along*Math.cos(cam.pitch)+y*Math.sin(cam.pitch)
 if(near<.065||along<=0||h<.001)return false
 const ratio=cam.focal/(mm*near)
 const u=h*Math.sin(delta)*ratio,v=(y*Math.cos(cam.pitch)-along*Math.sin(cam.pitch))*ratio
 const across=u*Math.hypot(h,y)/Math.hypot(1,u,v)
 if(Math.abs(across)>=h)return false
 const pitch=Math.atan2(y,Math.sqrt(h*h-across*across))-Math.atan(v)
 if(pitch<(cam.flying?-Math.PI/2:-1.15)||pitch>1.14)return false
 cam.yaw=az-Math.asin(across/h)
 cam.pitch=pitch
 return true
}
