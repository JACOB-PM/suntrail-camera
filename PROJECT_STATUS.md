# 寻光 · 开发交接

[试玩与操作](README.md) · [深圳](https://jacob-pm.github.io/suntrail-camera/?city=sz) · [洛杉矶](https://jacob-pm.github.io/suntrail-camera/) · [数据署名](sources.html)

**2026-12-30 更新**　本文对应 GitHub `main` 的游戏代码 [5ae6dfc](https://github.com/JACOB-PM/suntrail-camera/commit/5ae6dfc2d0171728df461b6826d86fc373caaca5)。该提交补上了浏览器无法锁定鼠标时的窗口内转向。此次整理只改文档。

## 从这里接手

**当前阶段为玩法讨论和建模规划。** 先确定玩家进入建筑后能拍到什么，再确定开放范围。优先完善有辨识度的商圈、景点和地标。保留真实的空间关系，允许添加适合拍照的原创细节。动态人流和车流留到后期。

- **已核实**　双城室外漫游、白帆海岸与城市摄影练习、无人机、键位设置、拍摄回放和照片对比已有代码。
- **待补全**　福田 COCO Park 的露天中庭、坪洲站周边商业街区、洛杉矶机场航站楼群。存在机位不代表周围已精细建模。
- **待决定**　首个可进入的公共空间、交互触发方式、是否加入摄影委托。下面的验收建议可用于估算工作量，尚未排入发布计划。

### 版本与发布

| 来源 | 本次核对结果 |
| --- | --- |
| GitHub | [代码仓库](https://github.com/JACOB-PM/suntrail-camera) 根目录为静态站点，入口是 `index.html`。本文的功能、数量和路径以该仓库为准。 |
| Sites | [备用入口](https://suntrail-camera-walk-7k5.jacobpm.chatgpt.site) 的最新保存记录为第 17 版，来源提交 `c98b9b0`。仅核对了版本记录，未逐文件比对。 |

继续开发前先查看 `git log -1 --oneline` 和 `git status --short`。如果要同步两处站点，先比较入口、脚本、地图和资源差异，保留各自尚未合并的修改。脚本中的 `?v=17` 用于资源缓存，不能凭它判断两份源码一致。

## 下一轮讨论建议

建议用 COCO Park 做第一个小范围试验。玩家从街口看到弧形门厅，走到下沉广场仰拍，再上露台俯拍同一场景，最后在现有相册里比较两张照片。这个过程可以检验高差、通行和取景是否值得继续扩展。

| 需要决定 | 建议先试 | 取舍 |
| --- | --- | --- |
| 开放到哪里 | 先连通街面、广场和一段上层步道 | 三个高度各有不同构图，暂缓逐店室内装修 |
| 怎么进入 | 普通通道直接走入，电梯等需要选择的设施再显示操作提示 | 手机只在附近显示按钮。电脑要尊重现有改键，避免占用飞行键 |
| 给玩家什么目标 | 可选挑战「同一座广场，两个高度」，拍完直接对比 | 先沿用练习与相册功能，再评估委托、隐藏机位和奖励 |
| 如何保留城市特色 | 保留道路、入口、天际线和代表性轮廓，增加原创灯光或艺术装置 | 保留路人熟悉的空间关系，让新装置也能成为取景前景 |

动态天气、时间控制、职业经济、可驾驶载具和多人模式均为候选想法。当前已有三种光线预设和七档移动速度，持续昼夜变化和载具驾驶仍需单独设计。

## 三处建模缺口

### 1. 福田星河 COCO Park

[从深圳机位 46 观察](https://jacob-pm.github.io/suntrail-camera/?city=sz&spot=46) · [设计方项目资料](https://www.aedas.com/sc/project/futian-coco-park/)

现有 [malls.js](malls.js) 的 `coco(f)` 负责弧形入口等外观。先核对默认建筑轮廓、地表和定制模型的重叠范围，再把围绕广场的楼体、步道和碰撞区域分开。下沉广场还要处理地面高度，单独去掉屋顶仍可能挡住玩家。

- [ ] 从街面连续走到广场，能看到天空、上层栏杆和周围建筑。
- [ ] 无人机可以穿过开口下降，落地后可正常步行，实体墙仍能阻挡穿越。
- [ ] 从远处高速接近，再返回机位 46，检查旧建筑、地表或碰撞体是否重新盖住开口。

### 2. 坪洲站与宝安大仟里

[打开深圳地图](https://jacob-pm.github.io/suntrail-camera/?city=sz) · [商场与地铁位置参考](https://qh.sz.gov.cn/sygnan/qhzx/zthd_1/qhgnz/shzqh/xf/sqjd/content/post_12073733.html)

当前 [spots.js](spots.js) 没有坪洲专属预设。先从大地图核对 1 号线坪洲站 A 口到宝安大仟里的实际步行关系，区分站口、商业主入口、沿街小店和后排住宅。先补街面层的招牌、雨棚、路口与停放车辆。

- [ ] 从站口步行到商场，沿途有连续的人行空间，入口没有被自动生成的街景道具挡住。
- [ ] 新增机位后可搜到「坪洲」「大仟里」等名称，旧分享链接仍指向原地点。
- [ ] 分别用广角和长焦检查店面、住宅与商场的层次，在手机竖屏检查路牌遮挡。

### 3. 洛杉矶国际机场 LAX

[机场全景 7](https://jacob-pm.github.io/suntrail-camera/?spot=7) · [主题建筑 40](https://jacob-pm.github.io/suntrail-camera/?spot=40) · [机场官方布局图](https://www.flylax.com/sites/lax/files/2025-07/LAX%20Airline%20Location%20Map.pdf)

先从两个现有机位核对全景和近景。按 T1–T3、国际航站楼 B、T4–T8 的相对位置补齐主体，保留中央停车区、上下层道路和登机廊桥之间的空间。航站楼内部与动态航班另行讨论。

- [ ] 从空中能辨认航站楼群和中央环路，原有主题建筑仍可取景。
- [ ] 地面视角能分辨到达层与出发层。沿桥下通过时不被桥面碰撞体拦住。
- [ ] 用 200 mm 检查远处屋顶及廊桥，切回广角后确认没有重叠闪烁或大片缺失。

## 源码入口

| 工作 | 从哪里读 | 注意事项 |
| --- | --- | --- |
| 启动、模式、相册 | [index.html](index.html) → [game.js](game.js) | `?city=sz` 进入深圳，默认洛杉矶。`?scene=coast` 和 `?scene=la` 进入练习场景 |
| 取景和成像 | [camera.js](camera.js)、[lens.js](lens.js)、[optics.js](optics.js) | 13–200 mm、P/A/S/M、点按对焦。测试时兼顾横竖屏和照片回放 |
| 移动、飞行与键位 | [navigation.js](navigation.js)、[keyboard.js](keyboard.js)、[mouselook.js](mouselook.js) | 默认 F 起降、E 上升、Q 下降、T 俯拍、H 帮助。绑定由用户修改，提示应读取当前键位 |
| 机位与地图 | [spots.js](spots.js)、[regionmap.js](regionmap.js)、[earth.js](earth.js) | 机位数组下标就是分享链接中的 `spot`。优先追加，核对商圈筛选、别名、缩略图和旧链接 |
| 分块加载 | [range.js](range.js)、[metro-worker.js](metro-worker.js)、[metromesh.js](metromesh.js) | 深圳 [345 块](sz/index.json)，洛杉矶 [231 块](metro/index.json)。检查延迟加载、掉头和切城 |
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
| 商场、街景、机位 | `malls.mjs`、`exteriors.mjs`、`shenzhen.mjs`、`metro.mjs` |
| 桥梁、移动、地图更新 | `bridges.mjs`、`navigation.mjs`、`fast.mjs` |
| 相机、输入与界面 | `camera.mjs`、`controls.mjs`、`keyboard.mjs`、`mouselook.mjs`、`city.mjs` |

历史反馈包括切换场景后无法移动、桥段断开和空气墙。以下是复测项目，当前版本是否仍能复现需实机确认。

1. 深圳 → 洛杉矶 → 白帆海岸 → 深圳。每次切换后检查移动、转向、起降和快门。
2. 开关自由视角，进入地图或相册再退出。检查光标释放、冲突换键、刷新后绑定，以及手机摇杆和双指缩放。
3. 客机档飞越分块边界并掉头，降落后走过桥上、桥下和商场入口。记录城市、坐标、方向、移速和复现步骤。
4. 同一机位分别拍 13 mm 和 200 mm，核对回放参数、对比和下载。新增地图或素材时更新 [数据署名](sources.html)。

本次文档整理依据源码、资源清单和版本记录。未运行游戏回归套件或做真机验收。下次交接请更新日期、代码提交、已验证结果、仍可复现的问题和下一项待决定的工作。玩家可见的变更同步到 README。
