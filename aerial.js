// Airborne free-shoot starting points. Station links provide a grounded reset.
export const viewpoints={
 city:[
  {name:'云端楼群',station:4,x:60,z:103,height:82,yaw:-.66,pitch:-.42,focal:33,light:2},
  {name:'日落栈桥',station:6,x:-98,z:-108,height:33,yaw:2.4,pitch:-.265,focal:25,light:1},
  {name:'大桥俯瞰',station:5,x:91,z:94,height:60,yaw:.32,pitch:-Math.PI/2,focal:23,light:2}
 ],
 bay:[
  {name:'灯塔与海',station:3,x:-11,z:14,height:24,yaw:.69,pitch:-.41,focal:31,light:0},
  {name:'悬崖花径',station:2,x:2,z:9,height:15,yaw:.2,pitch:-Math.PI/2,focal:24,light:0}
 ]
}
export const airViews=city=>city?viewpoints.city:viewpoints.bay
