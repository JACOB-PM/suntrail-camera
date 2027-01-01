// The colour and depth targets share the same projection as the software path.
const head=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`
export const fullScreen=head+`
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(p*2.-1.,0.,1.);
}`
const common=`
uniform vec2 size;
uniform float focal;
uniform vec3 eye;
uniform vec4 rotation;
uniform sampler2D noiseMap;
uniform sampler2D skyMap;
uniform int lightMode;
uniform vec4 sunWeights; // day, gold, blue (including night), night
uniform vec4 weather; // clouds, extinction, flash, rain
uniform vec4 solar; // sun x, sun y, lamp fraction, cloud offset
uniform float gain;
uniform float grain;
out vec4 outColor;
float noiseAt(vec2 p){return texture(noiseMap,(p+.5)/512.).r;}
vec3 ray(){
 vec2 p=(gl_FragCoord.xy-size*.5)/focal;
 float f=rotation.w-p.y*rotation.z;
 return vec3(f*rotation.x+p.x*rotation.y,rotation.z+rotation.w*p.y,f*rotation.y-p.x*rotation.x);
}
uniform int city;
uniform bool mirrored;
uniform float planeY;
uniform sampler2D shadeMap;
uniform vec2 lightOrigin;
uniform bool regional;
float shadowAt(vec3 p){
 vec2 uv=3.*(p.xz-lightOrigin+p.y*(lightMode==1?vec2(1.17,-1.64):vec2(.55,-.31))+vec2(256.,234.));
 if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1534.))))return 0.;
 vec2 f=fract(uv);ivec2 q=ivec2(uv);
 vec4 occlusion=step(vec4(p.y+.46),vec4(texelFetch(shadeMap,q,0).r,
 texelFetch(shadeMap,q+ivec2(1,0),0).r,texelFetch(shadeMap,q+ivec2(0,1),0).r,
 texelFetch(shadeMap,q+ivec2(1,1),0).r));
 return mix(mix(occlusion.x,occlusion.y,f.x),mix(occlusion.z,occlusion.w,f.x),f.y);
}
vec3 urban(vec3 rgb,vec3 dir,bool sky,bool water,float kind,vec3 pos){
 // Camera-relative position keeps triangle normals stable at the far map edges.
 vec3 dp=pos-eye;
 vec3 n0=cross(dFdx(dp),dFdy(dp));
 vec3 normal=n0*inversesqrt(max(dot(n0,n0),1.e-18));
 vec3 incident=normalize(dir);
 vec3 reflected=reflect(incident,normal);
 bool alloy=abs(kind-50.)<.25;
 bool skin=abs(kind-51.)<.25;
 bool modern=kind>=30.;
 float horizontal=modern?(kind>=40.?pos.x:pos.z):kind>=20.?pos.x:kind>=10.?pos.z:pos.x+pos.z;
 kind=mod(kind,10.);
 bool lit=abs(kind-4.)<.5;
 bool sea=city==2;
 bool timed=regional&&sunWeights.x>=0.;
 float day=sunWeights.x,gold=sunWeights.y,night=sunWeights.w,blue=sunWeights.z-night;
 float mist=1.-.28*night-.46*sunWeights.z;
 float cloud=weather.x;
 if(sky){
  vec3 v=normalize(dir);
  float h=v.y,clouds=clamp((rgb.r-93.-83.*max(0.,.32-h))*.0075,0.,1.);
  if(timed){
   float d=max(0.,2.-2.*dot(v,vec3(solar.xy,.13)));
   float t=clamp((h-.025)*1.91,0.,1.),q=clamp((h-.42)*2.05,0.,1.),glow=1./(1.+26.*d);
   float u=pow(1.-clamp(h*1.82,0.,1.),3.);
   vec3 orange=vec3(260.-117.*t-95.*q+clouds*(84.*t-26.)+147.*glow,173.-84.*t+4.*q+clouds*(86.*t-37.)+95.*glow*glow,84.+95.*t-25.*q+clouds*45.-36.*glow*glow);
   rgb=day*rgb+gold*orange+blue*(vec3(18,34,85)+vec3(181,66,64)*u+clouds*vec3(19,18,31))+night*(vec3(6,13,33)+vec3(21,24,22)*u+clouds*vec3(6,7,14));
   if(solar.y>-.02&&d<.00136)rgb=vec3(315,270,211);
   rgb=mix(rgb,(125.+58.*clouds+66.*(1.-t)-45.*weather.w)*mist*vec3(.94,1.,1.11),cloud)+weather.z*vec3(61,70,89);
  }else if(lightMode==1){
   vec2 sun=regional?vec2(v.z-.13,v.y-.11):v.xy+(sea?vec2(-.26,.125):vec2(.119,-.277))*v.z;
   float d=(regional?-v.x:sea?-v.z:v.z)>0.?dot(sun,sun):5.;
   float t=clamp((h-.025)*1.91,0.,1.),q=clamp((h-.42)*2.05,0.,1.),glow=1./(1.+26.*d),f=glow*glow;
   rgb=vec3(260.-117.*t-95.*q+clouds*(84.*t-26.)+147.*glow,173.-84.*t+4.*q+clouds*(86.*t-37.)+95.*f,84.+95.*t-25.*q+clouds*45.-36.*f);
   if(d<.00138)rgb=vec3(315.,272.,182.+50.*(1.-d/.00138));
  }else if(lightMode==2){
   float t=pow(1.-clamp(h*1.82,0.,1.),3.);
   rgb=vec3(18,34,85)+vec3(181,66,64)*t+clouds*vec3(19,18,31);
  }
 }else{
  vec3 base=rgb;
  bool glazing=modern&&(abs(kind-5.)<.5||abs(kind-7.)<.5);
  vec3 env=vec3(0.);
  float fresnel=pow(clamp(1.-abs(dot(incident,normal)),0.,1.),4.);
  if(glazing||skin||alloy){
   vec2 skyUV=vec2(.5+atan(reflected.x,reflected.z+.000001)/6.283185307,1.-asin(clamp(reflected.y,0.,1.))*.63661977);
   env=textureLod(skyMap,skyUV,0.).rgb*255.;
   float skyline=.035+.21*noiseAt(vec2(floor(85.*skyUV.x),11.));
   env=mix(vec3(45.,64.,76.)+32.*noiseAt(floor(skyUV*vec2(220.,10.))),env,smoothstep(skyline-.07,skyline+.04,reflected.y));
   vec3 sun=normalize(lightMode==1?vec3(-1.17,.75,1.64):vec3(-.55,1.,.31));
   float gleam=pow(max(dot(reflected,sun),0.),alloy?18.:91.);
   env+=vec3(184.,151.,101.)*gleam;
   if(lightMode==1)env=mix(env,vec3(255.,149.,86.),.38*max(0.,1.-abs(reflected.y)*1.28));
  }
  if(alloy||skin){
   vec2 panel=vec2((pos.x+pos.z*.42)*.52,(pos.y+pos.z*.13)*.78);
   if(abs(normal.y)>.84)panel=pos.xz*vec2(.31,.66);
   vec2 distToEdge=abs(fract(panel+.5)-.5);
   float seam=1.-smoothstep(.006,.03,min(distToEdge.x,distToEdge.y));
   float variance=noiseAt(floor(panel))-.5;
   rgb=mix(rgb*(.93+.083*variance),env,(alloy?.28:.49)+.29*fresnel);
   rgb*=1.-.21*seam*(1.-smoothstep(35.,165.,length(dp)));
  }else if(modern && kind>8.5){
   vec2 cell=pos.xz*vec2(1.55,2.7);
   cell.x+=mod(floor(cell.y),2.)*.5;
   vec2 edge=fract(cell);
   float grout=step(min(edge.x,edge.y),.028);
   rgb*=.94+.1*noiseAt(floor(cell))-.24*grout*(1.-smoothstep(10.,56.,length(pos-eye)));
  }else if(modern){
   bool apartment=abs(kind-6.)<.5;
   bool strip=kind>6.5;
   vec2 grid=vec2(horizontal/(apartment?3.36:strip?2.5:1.52),pos.y/(apartment?3.15:strip?4.48:4.11));
   vec2 cell=floor(grid),uv=fract(grid);
   float n=noiseAt(cell),refl=clamp(.34+dir.y*.71+pos.y*.00065,0.,1.);
   float edge=min(uv.x,1.-uv.x);
   if(apartment){
    if(uv.y<.065)rgb*=.57;
    else if(edge<.12||uv.y>.79||uv.y<.22)rgb*=.93+.07*n;
    else if(edge<.148||abs(uv.x-.5)<.018||uv.y>.77||uv.y<.255)rgb=vec3(206,210,209);
    else{
     rgb=mix(vec3(27,52,69),vec3(95,128,152),n);
     if((uv.x<.46&&n>.61)||(uv.x>.66&&n<.24))rgb+=vec3(77,54,34);
     if(timed?n>1.-.32*solar.z:lightMode==2&&n>.68){rgb=vec3(255,186,109);lit=true;}
    }
   }else{
    float skyline=sin(horizontal*.066+pos.y*.011)*.045+noiseAt(vec2(floor(horizontal*.053),0.))*.23;
    vec3 reflection=mix(mix(vec3(14,39,53),vec3(151,201,229),refl),env,.38+.34*fresnel);
    if(lightMode==1)reflection+=vec3(104,50,12)*pow(max(0.,1.-abs(dir.z-.21)*1.24),3.);
    if(refl<skyline+.16)reflection*=.64;
    rgb=rgb*(.44+.19*n)+reflection*.55;
    if(uv.y<(strip?.31:.165))rgb=strip?base*1.14:rgb*.66;
    else if(uv.y<.197||uv.y>.978)rgb*=.54;
    else if(timed?n>1.-.31*solar.z:lightMode>0&&n>(lightMode==2?.69:.92)){rgb=vec3(252.,169.+75.*n,103.+83.*n);lit=true;}
    if(edge<.026)rgb=vec3(40,59,72);
    if(edge<.012||mod(cell.x,5.)==0.&&uv.x<.062)rgb=vec3(178,196,200);
   }
  }else if(kind>8.5){
   vec2 tile=fract(vec2(horizontal*1.9+floor(pos.y*4.)*.5,pos.y*4.));
   rgb*=tile.y<.084||tile.x<.037?1.38:.87+.23*noiseAt(floor(pos.xy*vec2(2.,4.)));
  }else if(kind>7.5){
   float wave=noiseAt(pos.xz*vec2(1.62,9.2))-.5;
   float n=noiseAt(pos.xz*vec2(5.12,34.2)+wave*vec2(.74,2.8));
   rgb=rgb*(.92+(n-.5)*.17+.082*sin(pos.z*15.+pos.x*1.83+wave*4.))+vec3(4.,5.,15.);
   rgb+=210.*max(0.,n-.77);
  }else if(kind>4.5){
   vec2 coord=vec2(horizontal*(regional?.63:.91),pos.y*(regional?.302:.64));
   vec2 cell=floor(coord),uv=fract(coord);
   float n=noiseAt(cell);
   bool stone=abs(kind-6.)<.5;
   if(uv.x<(stone?.54:.92)&&uv.y<(stone?.57:.83)){
    float k=.58+.29*n+.17*clamp(pos.y/55.,0.,1.);
    rgb=stone?vec3(42,76,96)+n*vec3(23,29,42):rgb*k+vec3(16,27,40);
    if(timed?n>1.-.365*solar.z:lightMode>0&&n>(lightMode==2?.635:.883)){
     rgb=vec3(255.,154.+100.*noiseAt(vec2(cell.x+cell.y,0.)),106.+80.*noiseAt(vec2(cell.x,0.)));lit=true;
    }else if(lightMode==1&&kind>6.5&&sin(coord.x*.44+.03*pos.y)>.33)rgb+=vec3(101,46,6);
   }else if(!stone)rgb*=vec3(.53,.54,.63);
  }else if(kind>.5&&kind<3.5){
   rgb*=.82+.09*noiseAt(pos.xz*.9)+.11*noiseAt(pos.xz*6.)+.15*noiseAt(pos.xz*42.);
  }
  if(!lit){
   if(regional&&!water&&kind<7.5){
    vec3 sun=normalize(lightMode==1?vec3(-1.17,.75,1.64):vec3(-.55,1.,.31));
    if(timed)sun=vec3(solar.xy,.13);
    float direct=max(0.,dot(normal,sun));
    rgb*=.86+.23*direct+.04*max(0.,normal.y);
   }
   float shadow=shadowAt(pos)*(timed?(.85-.57*sunWeights.z)*(1.-.71*cloud):lightMode==2?.28:lightMode==1?.94:.85);
   rgb*=vec3(1.035,1.02,.99)-shadow*vec3(.4,.34,.21);
  }
  float range=length(pos-eye)/length(dir);
  float haze=regional?clamp(1.-exp(-range*.00031),0.,.97):clamp((range-27.)/420.,0.,1.);
  if(timed){
   if(!lit){
    float sh=clamp(dot(rgb,vec3(1.))/540.,0.,1.);
    float refl=water&&dir.x*solar.x>0.?max(0.,1.-abs(incident.z-.13)*6.)*119.*(1.-cloud):0.;
    vec3 orange=rgb*vec3(.83+.33*sh,.63+.22*sh,.65)+vec3(19,3,24)+refl*vec3(1.,.57,.16);
    rgb=rgb*day+orange*gold+(rgb*vec3(.31,.37,.54)+vec3(5,7,23))*blue+(rgb*vec3(.139,.183,.31)+vec3(2,3,11))*night;
    rgb=mix(rgb,dot(rgb,vec3(.3333))*vec3(.85,.99,1.16),cloud*vec3(.52,.44,.38))+weather.z*vec3(16,19,29);
   }
  }else if(lightMode==1){
   if(!lit){
    float sh=clamp(dot(rgb,vec3(1.))/540.,0.,1.);
    float refl=regional&&water&&dir.x<0.?max(0.,1.-abs(normalize(dir).z-.13)*6.)*119.:water&&sea&&dir.z<0.?clamp(1.-abs(dir.x-.26*dir.z)*4.,0.,1.)*(rgb.r*.96+45.):0.;
    rgb=rgb*vec3(.83+.33*sh,.63+.22*sh,.65)+vec3(19,3,24)+refl*vec3(1.,.57,.16);
   }

  }else if(lightMode==2){
   if(!lit)rgb=rgb*vec3(.31,.37,.54)+vec3(5,7,23);

  }
  if(regional&&kind>4.5&&kind<7.5){
   vec3 avg=base*(abs(kind-6.)<.5?vec3(.71):vec3(.76,.79,.8))+vec3(15,21,31);
   if(lightMode==1)avg=avg*vec3(1.,.85,.7)+vec3(27,0,18);
   if(lightMode==2)avg=avg*vec3(.49,.47,.62)+vec3(19,12,18);
   rgb=mix(rgb,avg,.96*clamp((range/focal-.18)*.895,0.,1.));
  }
  if(timed){
   vec3 horizon=day*vec3(193,223,240)+gold*vec3(251,152,143)+blue*vec3(142,93,160)+night*vec3(27,34,57);
   rgb=mix(rgb,mix(horizon,vec3(173,186,204)*mist,cloud),1.-(1.-haze)*exp(-range*weather.y));
  }else rgb=mix(rgb,lightMode==1?vec3(251,152,143):lightMode==2?vec3(142,93,160):vec3(193,223,240),haze);
 }
 return (clamp(rgb,0.,255.)*gain+grain*(noiseAt(floor(gl_FragCoord.xy))-.5))/255.;
}
vec3 grade(vec3 rgb,vec3 dir,bool sky,bool water){
 if(city>0)return urban(rgb,dir,sky,water,0.,eye+dir*(water?-eye.y/dir.y:0.));
 if(lightMode!=0){
  float brightness=dot(rgb,vec3(.44,.4,.16))/255.;
  float sh=brightness*brightness;
  float horizon=clamp(1.-abs(dir.y)*2.68,0.,1.);
  vec3 unitDir=normalize(dir);
  float sx=unitDir.x+.142*unitDir.z,sy=unitDir.y-.104*unitDir.z;
  float r=sx*sx+sy*sy;
  float sun=dir.z>0.?1./(1.+12.*r):0.;
  float flare=sun*sun*(sky?90.:27.);
  if(lightMode==1){
   if(sky){
    rgb=rgb*vec3(.92,.62,.68)+vec3(horizon*157.,brightness*16.,7.-sh*70.)+flare*vec3(1.2,.94,.66);
    if(dir.z>0.&&r<.00053*unitDir.z*unitDir.z)rgb=vec3(582,488,240);
   }else{
    float purple=(1.-brightness)*27.;
    rgb=rgb*vec3(.92,.69,.64)+vec3(rgb.g*.19+purple,sh*29.,purple)+flare*vec3(1.,.8,.49);
    if(water&&dir.z>0.)rgb+=190.*clamp(1.-abs(sx)*5.,0.,1.)*(brightness+.31)*vec3(1.,.42,.1);
   }
  }else{
   bool lamp=distance(rgb,vec3(255,223,137))<1.2;
   rgb=rgb*vec3(.31,.56,.71)+vec3(sh*47.,sh*13.,22.);
   if(sky)rgb+=horizon*vec3(68.,36.,11.);
   if(lamp)rgb=vec3(255,209,96);
  }
 }
 float n=grain*(noiseAt(floor(gl_FragCoord.xy))-.5);
 return (rgb*gain+n)/255.;
}
`
export const landscape=head+common+`
void main(){
 vec3 dir=ray();
 if(mirrored)dir.y=abs(dir.y);
 if(dir.y>=0.){
  vec2 uv=vec2(.5+atan(dir.x,dir.z)/6.283185307,1.-asin(clamp(normalize(dir).y,0.,1.))*.636619772);
  if(regional)uv.x=fract(uv.x+solar.w);
  outColor=vec4(grade(texture(skyMap,uv).rgb*255.,dir,true,false),1.);
  gl_FragDepth=1.;
 }else{
  float D=-eye.y/dir.y;
  vec2 sea=eye.xz+D*dir.xz;
  float t=clamp(1.-(D-18.)/82.,0.,1.),haze=clamp((D-155.)/1300.,0.,.57);
  vec3 base=mix(mix(vec3(32,116,172),vec3(64,214,201),t*t),vec3(179,227,238),haze);
  float row=noiseAt(vec2(floor(sea.y*2.),0.))*.04;
  float a=(noiseAt(sea*vec2(.072,.082))-.48)*.46+(noiseAt(sea*vec2(.24,1.85))-.5)*.17+row;
  float wv=noiseAt(sea*vec2(1.4,16.));
  float e=noiseAt(sea*vec2(.95,21.)+vec2(206,303));
  float spec=clamp((wv*.5+e*.5-.77)*12.,0.,1.)*clamp((180.-D)/60.,0.,1.);
  float shine=clamp(1.-abs(normalize(dir).x+.36)*3.,0.,1.);
  float v=(a*92.+(wv-.5)*20.)*(1.-haze)+spec*(125.+shine*180.)+shine*18.;
  vec3 rgb=clamp(base+vec3(v*1.23+4.,v,v*.86),0.,255.);
  outColor=vec4(grade(rgb,dir,false,true),1.);
  gl_FragDepth=1.-.065/D;
 }
}`
export const vertex=head+`
uniform vec2 size;
uniform float focal;
uniform vec3 eye;
uniform vec4 rotation;
uniform bool mirrored;
uniform float planeY;
layout(location=0) in vec3 pos;
layout(location=1) in vec4 color;
out vec3 world;
flat out vec4 material;
out vec2 artUV;
void main(){
 vec3 pt=pos-eye;
 if(mirrored)pt.y=2.*planeY-pos.y-eye.y;
 float az=pt.x*rotation.x+pt.z*rotation.y;
 float z=az*rotation.w+pt.y*rotation.z;
 vec2 xy=vec2(pt.x*rotation.y-pt.z*rotation.x,pt.y*rotation.w-az*rotation.z);
 gl_Position=vec4(xy*focal*2./size,z-.13,z);
 world=pos;
 material=color*255.;
 artUV=vec2(0.);
 if(material.a>63.5){
  // Two oriented triangles per panel. Vertex buffers contain whole triangles.
  int i=gl_VertexID%3;
  vec2 uv=i==0?vec2(0.,1.):vec2(i==1||material.a<64.5?1.:0.,i==1&&material.a<64.5?1.:0.);
  float id=floor(material.b+.5);
  vec2 dim=id<88.?vec2(384.,72.):vec2(192.);
  vec2 cell=id<88.?vec2(mod(id,4.),floor(id/4.)):vec2(mod(id,8.),floor((id-88.)/8.)+8.25);
  artUV=(cell*dim+1.5+uv*(dim-3.))/vec2(1536.,1968.);
 }
}`
export const surfaces=head+common+`
uniform sampler2D reflectionMap;
uniform float waterMix;
in vec3 world;
flat in vec4 material;
in vec2 artUV;
uniform sampler2D retailMap;
void main(){
 bool panel=material.a>63.5;
 vec3 rgb=panel?texture(retailMap,artUV).rgb*255.:material.rgb;
 if(city>0){
  if(mirrored&&world.y<planeY+.035)discard;
  vec3 col=urban(rgb,ray(),false,abs(material.a-8.)<.5,panel?4.:material.a,world);
  if(waterMix>.5&&abs(material.a-8.)<.5){
   vec2 uv=gl_FragCoord.xy/size;
   float k=noiseAt(world.xz*vec2(2.5,22.67))-.5;
   float rr=noiseAt(world.xz*vec2(1.42,9.5)+vec2(0.,1.3*k))-.5;
   vec2 ripple=vec2(k*.004,rr*.017+k*.008);
   vec3 refl=texture(reflectionMap,uv+ripple).rgb;
   float f=clamp(1.-abs(normalize(ray()).y),0.,1.);
   col=mix(col,refl*vec3(.88,.97,1.),.22+.55*f*f);
  }
  // The focus pass uses alpha as a wet-road mask before resolving the lens.
  float puddle=0.;
  if(regional&&abs(material.a-1.)<.5&&length(world-eye)<175.&&ray().y<0.){
   puddle=.29+.56*noiseAt(world.xz*vec2(.54,.68));
  }
  outColor=vec4(col,1.-puddle);return;
 }
 if(material.a>.5){
  vec2 p=world.xz;
  float a=noiseAt(1.4*p),b=noiseAt(5.*p),c=noiseAt(25.*p);
  float g=(a-.5)*.18+(b-.5)*.1+(c-.5)*.16;
  if(material.a>1.5)g*=1.7;
  if(material.a>2.5)g=(b-.5)*.06+(.5-c)*.08;
  rgb*=1.+g;
 }else{
  float fog=clamp((length(world-eye)-29.)*.0026,0.,.76);
  rgb=mix(rgb,vec3(189,228,236),fog);
 }
 outColor=vec4(grade(rgb,ray(),false,false),1.);
}`
export const focusPass=head+`
uniform sampler2D source;
uniform sampler2D depths;
uniform vec2 size;
uniform vec2 axis;
uniform vec3 lens;
uniform vec3 road;
vec3 sampleRoad(vec2 p){
 vec4 src=texture(source,p);
 if(road.x<=0.||src.a>=.999)return src.rgb;
 float k=fract(52.982*fract(dot(floor(p*size),vec2(.067,.00584))));
 vec2 q=vec2(p.x+.009*(k-.5),2.*road.y-p.y-.046+(k-.5)*.051);
 if(q.y<=p.y||q.y>1.)return src.rgb;
 return mix(src.rgb,texture(source,q).rgb*(.52+.52*road.z+.38*k),road.x*(1.-src.a));
}
out vec4 outColor;
float coc(vec2 p){
 float dist=(1.-texture(depths,p).r)/.065-lens.y;
 float r=abs(dist)*lens.x;
 if(r>lens.z*.6)r=lens.z*(1.-.4/(1.+(r/lens.z-.6)*2.5));
 return sign(dist)*r;
}
void main(){
 vec2 uv=gl_FragCoord.xy/size;
 vec3 center=sampleRoad(uv);
 float r=coc(uv),a=abs(r);
 if(a<=.5){outColor=vec4(center,1.);return;}
 float ext=(a-.5)*min(a*.56,1.);
 bool pre=axis.x+axis.y<0.;
 if(pre&&a<5.){outColor=vec4(center,1.);return;}
 if(pre)ext=min(10.,ext*.275)*smoothstep(5.,9.,a);
 vec2 stepUV=abs(axis)*ext/size;
 int pairs=clamp(int(ceil(ext*.118)),6,12);
 vec3 acc=center;
 float total=1.;
 for(int i=1;i<=pairs;i++){
  float t=float(i)/(float(pairs)+.35);
  float weight=1.-t*t*.86;
  vec2 d=t*stepUV;
  vec2 pa=uv+d,pb=uv-d;
  float wa=weight*smoothstep(-.2,.8,coc(pa)*sign(r));
  float wb=weight*smoothstep(-.2,.8,coc(pb)*sign(r));
  acc+=sampleRoad(pa)*wa+sampleRoad(pb)*wb;
  total+=wa+wb;
 }
 outColor=vec4(acc/total,1.);
}`
export const probe=head+`
uniform vec2 samplesAt[8];
uniform sampler2D depths;
out vec4 outColor;
void main(){
 float iz=(1.-texture(depths,samplesAt[int(gl_FragCoord.x)]).r)/.065;
 float encoded=floor(min(200.,1./max(.005,iz))*1000.+.5);
 outColor=vec4(mod(encoded,256.),mod(floor(encoded/256.),256.),floor(encoded/65536.),255.)/255.;
}`
