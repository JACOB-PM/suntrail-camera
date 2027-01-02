# 寻光 · 开发交接

[试玩与操作](README.md) · [深圳](https://jacob-pm.github.io/suntrail-camera/?city=sz) · [香港](https://jacob-pm.github.io/suntrail-camera/?city=hk) · [洛杉矶](https://jacob-pm.github.io/suntrail-camera/) · [数据署名](sources.html)

**2027-01-02 更新 · 阿纳海姆双园**

- 洛杉矶机位 0–70 保持不变。71–72 为两个室内，73–77 为北园与彩湾，78–79 是室外街拍，80–81 为双园航拍和酒店。新增五组委托。
- [eastside.js](eastside.js) 从原地图东缘接续两条高速车道，扩展 20,480 米。保留 MX 和原网格索引，用 east 限制移动和地图平移。扩展区为游戏生成，未导入新的实测街区数据。
- [anaheim.js](anaheim.js) 只在进入附近街区时加载。[orange.js](orange.js) 统一轨道、机位与乘坐镜头，过山车分别按速度与弧长采样。[sunshow.js](sunshow.js) 生成列车、座舱与水舞，烟花复用既有曝光合成。
- [anaheim.mjs](tests/anaheim.mjs) 检查边界衔接、三条闭环轨道、动态场景、烟花慢门、城门与湖水。浏览器复测入口为 [城堡](https://jacob-pm.github.io/suntrail-camera/?spot=73) 与 [湖畔](https://jacob-pm.github.io/suntrail-camera/?spot=76)。

**2027-01-02 更新 · 香港乐园与缆车**

- 保留机位 0–25。26–28 是竹篙湾星潮乐园，29–30 是海洋公园，31–32 是昂坪和东涌，33–34 是维港长廊与观光船。新增四组双张委托。
- [hktrips.js](hktrips.js) 维护机位及三条观光路线。[hkparks.js](hkparks.js) 在香港地图工作线程中创建乐园、缆站、支塔、缆线和过山车。座舱、相机和静态支架使用相同的线路参数。
- [hkshows.js](hkshows.js) 计算花车、座舱、列车、观景栏杆和夜间演出。演出与城市暂停同步，慢门时对烟花轨迹单独积分。[parks.mjs](tests/parks.mjs) 检查线路净空、穿过城门、动态几何与快门定格。
- 浏览器复测时，在香港地点菜单搜“迪士尼”，确认出现三个机位。在城堡点烟花慢门并查看回放，在东涌乘缆车后暂停拍摄再直接到站。在烟花长廊登船，验证行程和退出选项。

**2027-01-02 更新 · 时间、天气与慢门**

- 三城漫游的顶部地点菜单增加「时间与天气」。[climate.js](climate.js) 管理分钟数、昼夜循环、天气过渡、雨丝与测光基准。配置保存在 `suntrail.v1` 的 `sky` 字段。时间和天气可以独立于动态模式运行，暂停键冻结两者。室内不叠加雨丝。
- [citylight.js](citylight.js) 和 [shaders.js](shaders.js) 使用相同的环境参数。湿路反射来自屏幕内的可见景物。天空、光照与天气均为模拟效果。
- [citymotion.js](citymotion.js) 在 1/30 秒至 1 秒曝光期间采样 3 至 16 次，按车辆标识连接灯轨。暂停时只拍一帧。[lens.js](lens.js) 在 WebGL 下逐帧合成。软件路径复用静态背景、累计颜色，再用中间帧深度计算一次景深。相册保留拍摄时的时间、天气和采样数。
- [climate.mjs](tests/climate.mjs) 覆盖跨日、预设、自动天气、室内避雨、湿路反射、车灯和实际软件合成。手动测试可在[铜锣湾](https://jacob-pm.github.io/suntrail-camera/?city=hk&spot=5)点「雨夜慢门」拍摄，再暂停拍一张比较。

**2027-01-02 更新 · 动态模式**　三城共用游戏设置中的动态模式开关，状态保存在 `suntrail.v1.dynamic`（`suntrail.v1` 对象中的字段）。进入练习场不加载街区动态。暂停只作用于当前场景，允许继续拍照、移动和对焦。

- [citymotion.js](citymotion.js) 根据当前街区道路、桥面高度与商圈专用路径定位。香港左行。行人和车辆仅参与渲染，路口让行、红绿灯、NPC 行为留待后续。
- [actors.js](actors.js) 生成当前画面的独立几何。WebGL 单独刷新动态顶点，软件预览在固定机位复用已着色的静态背景和深度，运动中降低软件预览分辨率。照片沿用原来的高分辨率。
- [motion.mjs](tests/motion.mjs) 在三城真实街区检查动态与静态画面差异、暂停复现、软件缓存和完整绘制结果一致性。交互复测可用香港 5、深圳 60、洛杉矶 55，关闭开关后切城，检查状态保留，恢复模式后暂停并按快门。

**2027-01-01 更新 · 香港漫游**　新增独立地图、24 个户外机位、维港茶座与霓虹冰室、10 组委托。切换城市会重新载入。渡轮菜单保留光线，跳转到机位 1、22、15。

**2026-12-31 更新 · 场景互动与街区加载**　场景与玩法见 [8edf9d7](https://github.com/JACOB-PM/suntrail-camera/commit/8edf9d7)，后续更新补充了首屏并行下载和加载超时处理。主站与 [备用站](https://suntrail-camera-walk-7k5.jacobpm.chatgpt.site) 使用相同的静态文件。仓库根目录对应备用站的 `dist/`，测试文件中的相对路径不同。

## 从这里接手

**先玩一组**　从 [福田中庭](https://jacob-pm.github.io/suntrail-camera/?city=sz&spot=60) 拍第一张，按 `I` 进入咖啡馆，再按一次查看任务。第二张可以步行到露台或直接选窗边。查看回放和相册，刷新确认进度。手机用画面上方同名按钮。

| 城市 | 新增可进入场景 | 强化区域 |
| --- | --- | --- |
| 深圳 | [64 星环咖啡馆](https://jacob-pm.github.io/suntrail-camera/?city=sz&spot=64)、[65 胶片工坊](https://jacob-pm.github.io/suntrail-camera/?city=sz&spot=65) | 购物公园与坪洲的室内外视角，华强北电路灯牌、东门灯笼、春笋裙楼、欢乐港湾座舱、明华轮灯串、深圳机场出发层 |
| 洛杉矶 | [70 观机厅](https://jacob-pm.github.io/suntrail-camera/?spot=70) | LAX 静态机坪视角、市中心塔冠、好莱坞剧院前庭、圣莫尼卡码头灯串、比佛利喷泉、格里菲斯穹顶与城市大道灯环 |

室内为游戏原创。坪洲可步行穿过店门。咖啡馆和观机厅通过切换机位进出，室内与露台在同一片城市几何中，未做贯通楼梯。普通住宅和工业区保留通用建模。

## 香港地图维护

- [hongkong.js](hongkong.js) 仅在香港地图加载。地标使用米制局部坐标，默认出生点在尖沙咀。机位与别名见 [spots.js](spots.js)，室内定义见 [rooms.js](rooms.js)。用 [机位 0](https://jacob-pm.github.io/suntrail-camera/?city=hk&spot=0) 确认海面与楼群可见，用 [机位 25](https://jacob-pm.github.io/suntrail-camera/?city=hk&spot=25) 确认窗外字向。
- [地图编译脚本](src/hongkong.py) 使用 Python、NumPy、SciPy、Pillow 与 Noto Sans CJK Bold。在仓库根目录运行 `python src/hongkong.py /path/to/HKMap/json`，输入来自 [Paulkit/HKMap](https://github.com/Paulkit/HKMap)。保留 [许可](hk/NOTICE.txt)。北部复用深圳高程，南部山形、道路与普通建筑近似生成，不能用于导航。
- [香港测试](tests/hongkong.mjs) 核对数据包、坐标往返、机位落地和飞行高度。新建模型时检查建筑遮挡、栏杆碰撞、光线与招牌朝向。旧城市无需下载香港地图包。

## 加载与性能复测

- 首页提前启动地图线程并预载天空和店面贴图。地图线程在载入建模模块的同时启动地形、地表、塔楼和道路高程请求。索引就绪后并行获取街区数据，地形及道路高程齐备后再构建。街名索引不阻塞取景。
- 手动切换时，目标横纵坐标与中心各相差不超过 110 米可直接复用。额外保留上一片手动街区，网格预算 22 MB。浏览器报告内存不超过 2 GB 时禁用上一片缓存。连续飞行和退出漫游时释放上一片缓存。
- 若首次启动等待超过 12 秒，页面提供重载和海岸练习入口。35 秒内未收到街区结果会终止当前线程，首次加载时回退到练习场景。移动中加载失败会保留原街区并重试。
- 不同城市仍需重新载入。未删减地图数据或降低渲染精度。分别复测首次打开、刷新、深圳 60 → 62、60 → 61 → 60、切洛杉矶和 LAX 67 → 68。以地点标题出现为统一参考，另观察首帧及能否操作。避免将网络等待与本地建模计时混用。

## 玩法和后续工作

[rooms.js](rooms.js) 定义房间锚点、朝向、楼层与门外机位。[interiors.js](interiors.js) 构建家具、墙、栏杆和楼板。碰撞分楼层计算，步行进屋和无人机降落使用不同落点。新增编号只能追加，避免更改旧分享链接。

[briefs.js](briefs.js) 定义 29 组双张委托。进入地点菜单点「委托」查看列表。满足曝光和机位条件后按拍摄方向、焦段、光线或窗边位置判定，不识别遮挡或照片主体。进度键为 `suntrail.pairs.v1.sz`、`suntrail.pairs.v1.hk` 和 `suntrail.pairs.v1.metro`。后续可用主体投影与遮挡检测细化判定，再评估连续楼梯和行人避让。

## 源码入口

| 工作 | 从哪里读 | 注意事项 |
| --- | --- | --- |
| 启动、模式、相册 | [index.html](index.html) → [game.js](game.js) | `?city=sz` 进入深圳，`?city=hk` 进入香港，默认洛杉矶。`?scene=coast` 和 `?scene=la` 进入练习场景 |
| 取景和成像 | [camera.js](camera.js)、[lens.js](lens.js)、[optics.js](optics.js) | 13–200 mm、P/A/S/M、点按对焦。测试时兼顾横竖屏和照片回放 |
| 移动、飞行与键位 | [navigation.js](navigation.js)、[keyboard.js](keyboard.js)、[mouselook.js](mouselook.js) | 默认 F 起降、E 上升、Q 下降、T 俯拍、H 帮助。绑定由用户修改，提示应读取当前键位 |
| 机位与地图 | [spots.js](spots.js)、[regionmap.js](regionmap.js)、[earth.js](earth.js) | 机位数组下标就是分享链接中的 `spot`。优先追加，核对商圈筛选、别名、缩略图和旧链接 |
| 分块加载 | [range.js](range.js)、[metro-worker.js](metro-worker.js)、[metromesh.js](metromesh.js) | 香港 [42 块](hk/index.json)，深圳 [345 块](sz/index.json)，洛杉矶 [231 块](metro/index.json)。检查延迟加载、掉头和切城 |
| 建筑和街景 | [landmarks.js](landmarks.js)、[architecture.js](architecture.js)、[malls.js](malls.js)、[storefronts.js](storefronts.js) | `replacement` 处理原轮廓替换，`studio` 创建定制几何与碰撞数据。核对近景、远景和可落地区域 |
| 桥梁与轨道 | [decks.js](decks.js)、[transit.js](transit.js)、[raildraw.js](raildraw.js) | 检查上下层通行、地下段消隐及静态列车外景 |

**兼容已有存档。** 设置与进度使用 localStorage 的 `suntrail.v1`，键位用 `suntrail.keyboard.v1`。照片使用 IndexedDB 的 `suntrail-pictures`，最多保留 24 张。不同站点各自存储，测试清理数据前先导出照片。

## 验证与交接

在仓库根目录启动静态服务器，另开终端用 Node.js 24 执行测试。运行方法也见 [README](README.md)。

```sh
python3 -m http.server 8000
```

```sh
node --test tests/*.mjs
```

| 改动 | 优先检查的测试文件（均在 [tests](tests/) 下） |
| --- | --- |
| 商场、街景、机位 | `rooms.mjs`、`destinations.mjs`、`malls.mjs`、`exteriors.mjs`、`shenzhen.mjs`、`metro.mjs` |
| 桥梁、移动、地图更新 | `startup.mjs`、`bridges.mjs`、`navigation.mjs`、`fast.mjs` |
| 相机、输入与界面 | `camera.mjs`、`controls.mjs`、`keyboard.mjs`、`mouselook.mjs`、`city.mjs` |

历史反馈包括切换场景后无法移动、桥段断开和空气墙。以下是复测项目，当前版本是否仍能复现需实机确认。

1. 深圳 → 香港 → 洛杉矶 → 白帆海岸 → 深圳。每次切换后检查移动、转向、起降和快门。
2. 开关自由视角，进入地图或相册再退出。检查光标释放、冲突换键、刷新后绑定，以及手机摇杆和双指缩放。
3. 客机档飞越分块边界并掉头，降落后走过桥上、桥下和商场入口。记录城市、坐标、方向、移速和复现步骤。
4. 同一机位分别拍 13 mm 和 200 mm，核对回放参数、对比和下载。新增地图或素材时更新 [数据署名](sources.html)。

本轮 Node.js 24 共 20 组测试，覆盖香港 35 个、深圳 66 个与洛杉矶 82 个机位。[rooms.mjs](tests/rooms.mjs) 检查室内步行、所有委托的正反向样例、同街区及往返复用、过期请求和缓存清理。[startup.mjs](tests/startup.mjs) 在三城加载真实数据，验证主要数据文件只请求一次，并模拟地图超时与恢复。桌面预览已完成福田组照并刷新验证进度。手机真机的帧率、触控与内存峰值仍需验证。
