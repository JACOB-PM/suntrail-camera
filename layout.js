// A compressed region. Both the mesh builders and the field map use X / Z
// in game metres. Positive Z points inland and X follows the southeast coast.
export const avenues=[-154,-98,-48,0,41,91,141,191]
export const streets=[-67,-28,18,60,101,128,211]
export const lake={x:-25,z:81,w:13.8,d:12.9}
export const canal={x:65,z:-46,w:4.4,d:12.9}
export const bridgeHeight=x=>1.68*Math.max(0,1-((x-65)/6)**2)
export const loopRoad=Array.from({length:69},(_,i)=>[-157+i*1.54,68+i*1.91+14*Math.sin(i*.202)])
export const ridgeRoad=Array.from({length:70},(_,i)=>[-161+1.56*i,195+10*Math.sin(i*.16)])
export const freeway=Array.from({length:45},(_,i)=>[141+4*Math.sin(i*.16),3+i*5.4])
export const inLake=(x,z)=>((x-lake.x)/lake.w)**2+((z-lake.z)/lake.d)**2<1.035
export function wet(x,z){
 if(inLake(x,z))return true
 if(Math.abs(x-canal.x)<canal.w&&Math.abs(z-canal.z)<canal.d&&Math.abs(z+45)>1.1)return true
 return x>53&&Math.abs(z-81)<7.8&&Math.abs(x-91)>8.05&&Math.abs(x-141)>7
}
export function streetHeight(x,z){
 if(Math.abs(x-65)<6&&Math.abs(z+45)<=1.1)return 2.18+bridgeHeight(x)
 if(x>53&&Math.abs(z-81)<8&&Math.abs(x-91)<=8.05)return 2.052
 if(x>53&&Math.abs(z-81)<8&&Math.abs(x-141)>7)return 2.075
 return 2
}
export const footprints=[]
export const paths=[]
export const grounds=[]
export function recordPlot(x,z,w,d,type='block'){
 if(x>188||x< -189||z>232||z< -201||Math.min(w,d)<1.8)return
 footprints.push({x,z,w,d,type})
}
export function districtAt(x,z){
 if(z< -112)return Math.abs(x+54)<19?'圣莫尼卡码头':'太平洋'
 if(z< -79)return x< -105?'马里布海岸':x< -27?'圣莫尼卡':'威尼斯海滩'
 if(x< -49&&z>50)return z>126?'格里菲斯公园':'好莱坞山'
 if(z>174)return x<1?'唐人街':x>74?'联合车站':'市中心'
 if(z>127&&x>41&&x<93)return '小东京'
 if(z>60&&x< -7&&z<103)return '回声公园'
 if(x>48&&z>69&&z<95)return '洛杉矶河'
 if(x>55&&z>=14&&z<=69)return '艺术区'
 if(z>=94)return '市中心'
 if(x>=110&&z< -28)return '洛杉矶机场'
 if(z< -30&&x>43&&x<86)return '威尼斯运河'
 if(x< -85)return '比佛利山庄'
 if(x< -49)return '奇迹一英里'
 if(z< -38)return '西区'
 return '好莱坞'
}
