import {project,view,pick} from './engine.js?v=12'
import {radius,lensScale} from './optics.js?v=12'

// A landing approach parallel to the shoreline. Units are game metres.
export let jet=null
export function airliner(g,c,time){
 jet=null
 if(!c.city||c.x<68||c.z>1||c.z< -108)return
 const x=141+((time+4.7)%12-6)*14,z=-92,y=25+(x-141)*.058
 const {F,W,H}=view()
 const [cx,cy,d]=project(x,y,z)
 if(d<2||cx< -F*10/d||cx>W+F*10/d||cy< -F*4/d||cy>H+F*4/d)return
 if(pick(cx/W,cy/H)<d-1)return
 const [a,b]=project(x+8,y+.55,z),[u,v]=project(x-8,y-.55,z)
 if(cx>0&&cx<W&&cy>0&&cy<H&&a>0&&a<W&&u>0&&u<W&&b>0&&b<H&&v>0&&v<H)jet={x:cx/W,y:cy/H,dist:d}
 g.save()
 const blur=radius(lensScale(c,F),1/c.focus,1/d,Math.max(W,H)*.046)*.44
 const gain=2**(.45*Math.log2(c.iso/100*[15680,1881.6,250.88][c.light]/(c.a*c.a*c.t)))
 if('filter' in g)g.filter='brightness('+Math.min(5,Math.max(.15,gain*(c.light===2?.52:1)))+')'+(blur>.6?' blur('+blur+'px)':'')
 const n=Math.min(20,Math.max(1,Math.ceil(Math.hypot(a-u,b-v)/c.t)))
 g.globalAlpha=n===1?1:Math.min(1,2.1/n)
 for(let step=0;step<n;step++){
  const px=x+(n>1?14*(step/n-.5)/c.t:0)
  function P(a,b,q=0){return project(px+a,y+b+a*.058,z+q)}
  function shape(col,...points){
   g.fillStyle=col;g.beginPath()
   for(let p of points){let [u,v,t]=P(...p);if(t<.13)return;g.lineTo(u,v)}
   g.closePath();g.fill()
  }
  function disc(h,j,k,r,color){
   let [a,b,d]=P(h,j,k)
   if(d<.2)return
   g.fillStyle=color;g.beginPath();g.arc(a,b,F*r/d,0,Math.PI*2);g.fill()
  }
  const dir=c.z>z?1:-1
  function wing(q){
   shape(q>0?'#8899ab':'#a7bccb',[1,.01],[-2,-.28],[-4.8,.33,7*q],[-4.21,.36,7*q])
   shape('#d93548',[-4.81,.33,7*q],[-4.21,.35,7*q],[-4.7,1.08,7.18*q])
   shape('#26638a',[-1.9,-.41,2.7*q],[-.1,-.41,2.7*q],[.1,-1.25,2.7*q],[-1.69,-1.21,2.7*q])
   shape('#e4ebeb',[-.13,-.41,2.7*q],[.1,-.41,2.7*q],[.17,-1.25,2.7*q],[-.1,-1.25,2.7*q])
   shape('#728398',[-5.3,.1],[-7,.28],[-7.39,.56,3.2*q],[-6.81,.51,3.2*q])
   disc(-4.54,.92,7*q,.103,q>0?'#ff7358':'#75e99b')
  }
  wing(-dir)
  shape('#db3b4b',[-7.19,.32],[-7.84,3.33],[-6.91,3.22],[-4.61,.58])
  shape('#ffe05d',[-7.57,2.29],[-6.21,2.51],[-5.85,2.12],[-7.47,1.87])
  shape('#fffbeb',[-7.8,.55],[-3,.93],[5.25,.93],[6.21,.72],[7.05,.09],[7.54,-.23],[7.43,-.48],[6.21,-.83],[-4.2,-.81],[-7.52,.06])
  shape('#9caec4',[-7.48,.19],[-3.95,-.32],[7.5,-.32],[7.4,-.55],[6.21,-.853],[-4.2,-.853])
  shape('#1f3c62',[5.82,.56],[6.35,.56],[6.99,.079],[5.84,.079])
  for(let i=-11;i<13;i++)disc(i*.409,.21,0,.102,'#425375')
  for(let i of [-1.93,5.22]){shape('#242737',[i,-.66],[i+.1,-1.46],[i+.23,-1.46],[i+.15,-.66]);disc(i+.18,-1.42,0,.177,'#282c3d')}
  wing(dir)
 }
 g.restore()
}
