// New districts can add a subject, camera and lesson here. Photo picker,
// course, search and street map then refer to the same stable index.
export const additions=[
 {name:'威尼斯运河',en:'Venice Canals',view:[65,-60.4,0,.035,27,0,16],subject:[65,4.77,-45],
 lesson:['桥下的倒影','把白色拱桥拍在画面中央','用 35 mm 以内的焦距，让桥顶位于画面中央，给水面和两岸各留一点空间。','水面和桥栏形成一对弧线。再试着走上桥，看看引导线如何改变。']},
 {name:'回声公园湖',en:'Echo Park Lake',view:[-25,65.4,.098,.14,26,0,16],subject:[-24,7.69,84],
 lesson:['喷泉与天际线','用湖面做前景，保留喷泉的顶端','选择晴天，用 35 mm 以内的焦距，瞄准湖心喷泉，留一点天空。','把湖面、喷泉和楼群分成近中远三层，照片会更有纵深。']},
 {name:'艺术区',en:'Arts District',view:[116,24,0,.141,22,0,13],subject:[112.66,7.06,41.86],
 lesson:['墙上的落日','拍下彩色壁画的太阳与文字','用 24 mm 或更短焦距，正对仓库彩绘墙，左右两端留点空白。','尽量让镜头正对墙面，壁画两端的大小更接近。']},
 {name:'小东京',en:'Little Tokyo',view:[65,135.6,0,.237,24,2,15],subject:[65,19.64,167],
 lesson:['灯下的塔尖','在蓝调时段用灯笼框住塔尖','选择蓝调，用 24 mm 以内的焦距，让塔尖接近中轴，两侧保留灯笼。','暖色灯笼和蓝色天空形成冷暖对比，近处的灯笼也可以组成画框。']},
 {name:'联合车站',en:'Union Station',view:[115,167,.17,.28,22,0,13],subject:[125.1,16.02,194.08],
 lesson:['车站时钟','让钟楼和车站拱门同时入镜','用广角拍摄，稍微抬头，把右侧时钟和正门上方的字都留在画面里。','同时拍下时钟和入口，可以交代一张旅行照片的时间和地点。']},
 {name:'城市之光',en:'Urban Light',view:[-66.79,-21.6,0,.018,25,2,14],subject:[-66.79,3.18,4],
 lesson:['灯阵的秩序','蓝调时段对准两列路灯间的空隙','用蓝调光线，保持视线水平，让两排灯之间的通道汇聚到中央。','重复的造型形成节奏，稍微横移就能改变两侧的对称程度。']},
 {name:'海滨球场',en:'Venice Courts',view:[-18.4,-86.1,3.408,.016,31,1,18],subject:[-23,4.06,-101.93],
 lesson:['海边的篮筐','日落时让远处篮板和海平线同框','选择日落，把远端的白色篮板放在画面中间，保留地面球场。','一个轮廓清楚的主体，能让大面积的天空和海面有视觉重心。']},
 {name:'马里布海岸',en:'Malibu Coast',view:[-135,-100,-1.86,.043,26,1,18],subject:[-175,4.1,-98],
 lesson:['海岸的折线','用广角拍下海岸尽头的礁石','日落时用 28 mm 以内的焦距望向西边，保留礁石和前景冲浪板。','让海岸线从画面一角向远处延伸，视线会自然跟着它走。']}
]
export function extraLesson(c,index,point,answer,ev){
 const data=additions[index],p=point(...data.subject)
 const fail=()=>answer(false,false,data.lesson[2])
 if(!p.in||!Number.isFinite(p.x))return fail()
 if(index<2&&(c.focal>35||Math.abs(p.x-.5)>.16))return fail()
 if(index===2&&(c.focal>24||!point(121.6,8.1,41.77).in))return fail()
 if(index===3&&(c.light!==2||c.focal>24||Math.abs(p.x-.5)>.13))return fail()
 if(index===4&&!point(116,12.3,194.08).in)return fail()
 if(index===5&&(c.light!==2||Math.abs(p.x-.5)>.09||Math.abs(c.pitch)>.23))return fail()
 if(index>=6&&c.light!==1||index===7&&c.focal>28)return fail()
 return answer(true,Math.abs(ev)<.51,data.lesson[3])
}
