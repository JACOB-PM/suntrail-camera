# 寻光 · 开发交接

[试玩与操作](README.md) · [深圳](https://jacob-pm.github.io/suntrail-camera/?city=sz) · [洛杉矶](https://jacob-pm.github.io/suntrail-camera/) · [数据署名](sources.html)

**2026-12-30 更新 · 三处城市取景地**　基于 [8c7846e](https://github.com/JACOB-PM/suntrail-camera/commit/8c7846e0831cd6508f3abacd4aae53340b74c12c) 开发。新增深圳 4 个、洛杉矶 3 个机位，现有链接编号保留。主站与 [备用站](https://suntrail-camera-walk-7k5.jacobpm.chatgpt.site) 使用相同的静态文件，备用站本轮源码提交为 `cef3da7`。仓库根目录对应备用站的 `dist/`，两处测试的相对路径不同。

## 从这里接手

本轮完成三处外景的首版。后续优先做能提供不同拍摄角度的商圈、景点和地标。普通住宅、工业区仍以通用建筑和路网为主。**室内交互、摄影委托尚在讨论，动态人流与车流后置。** 请先检查最新提交和本地改动，再决定同步范围。

| 地点与机位 | 本轮已实现 | 下一次复测或深化 |
| --- | --- | --- |
| [福田中庭](https://jacob-pm.github.io/suntrail-camera/?city=sz&spot=60) · [俯瞰](https://jacob-pm.github.io/suntrail-camera/?city=sz&spot=62) | 拆开实体商场，北门和西侧通道可步行进入。下沉 4 米的游戏地形、露台、沿廊商铺和原创双环装置 | 机位 46 仍从街边出发。观察远近切换及顶层遮挡，评估上层步行路线、栏杆碰撞与观景咖啡馆 |
| [坪洲大仟里](https://jacob-pm.github.io/suntrail-camera/?city=sz&spot=61) · [灯笼街](https://jacob-pm.github.io/suntrail-camera/?city=sz&spot=63) | 保留站口和住宅群，补建商业裙楼、店铺、灯笼和雨棚。A 口到门前的路径已测 | 街区布局和店招为创作，未逐店核实。后续补足斜向街口的生活细节 |
| [LAX 全景](https://jacob-pm.github.io/suntrail-camera/?spot=67) · [国际出发](https://jacob-pm.github.io/suntrail-camera/?spot=68) · [停机坪](https://jacob-pm.github.io/suntrail-camera/?spot=69) | T1–T8、B 航站楼、西侧登机区、波浪屋面、出发与到达层、静态飞机及廊桥。保留机位 7 与 40 | 测试覆盖 B 楼前两层各一条通路，未逐段走查机场所有匝道。暂未开放候机厅与航班模拟 |

[建筑及地图参考](sources.html) · [深圳商场模型](malls.js) · [机场模型](terminals.js) · [建筑轮廓替换](landmarks.js) · [地形及道路](metromesh.js)

## 下一轮玩法讨论

建议先试一组可跳过的摄影委托「同一座广场，两个高度」。让玩家在广场地面用星环框住一块招牌，再从二楼窗边拍到星环全貌。首个室内只需一间临窗咖啡馆和通往广场的楼梯，保留无人机作为自由探索工具。可用现有相册并排展示两张作品，奖励可以是由玩家照片生成的店内展板。

- **给玩家留选择。** 仅检查两张照片是否拍到同一主体、拍摄高度是否不同，不强制焦距和站位。可选提示按需展示。
- **先验证再推广。** 比较有无提示时能否找到第二个视角，评估玻璃反光和室内外曝光差是否值得增加教学。坪洲可做灯笼前景与招牌对焦，机场可做窗框与长焦压缩构图。
- **操作不冲突。** 门洞可直接通过，只有电梯等需要选择的设施才出现交互提示。键位要可修改，移动端就近显示按钮。暂缓动态天气、职业经济、载具驾驶和多人模式。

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
| 商场、街景、机位 | `destinations.mjs`、`malls.mjs`、`exteriors.mjs`、`shenzhen.mjs`、`metro.mjs` |
| 桥梁、移动、地图更新 | `bridges.mjs`、`navigation.mjs`、`fast.mjs` |
| 相机、输入与界面 | `camera.mjs`、`controls.mjs`、`keyboard.mjs`、`mouselook.mjs`、`city.mjs` |

历史反馈包括切换场景后无法移动、桥段断开和空气墙。以下是复测项目，当前版本是否仍能复现需实机确认。

1. 深圳 → 洛杉矶 → 白帆海岸 → 深圳。每次切换后检查移动、转向、起降和快门。
2. 开关自由视角，进入地图或相册再退出。检查光标释放、冲突换键、刷新后绑定，以及手机摇杆和双指缩放。
3. 客机档飞越分块边界并掉头，降落后走过桥上、桥下和商场入口。记录城市、坐标、方向、移速和复现步骤。
4. 同一机位分别拍 13 mm 和 200 mm，核对回放参数、对比和下载。新增地图或素材时更新 [数据署名](sources.html)。

本轮 Node.js 24 回归共 13 组，全部通过，覆盖深圳 64 个与洛杉矶 70 个机位。新增 [destinations.mjs](tests/destinations.mjs) 检查两处中庭入口、开口降落、坪洲商场通路和 B 楼上下层。桌面浏览器预览已切换 LAX、坪洲和中庭并检查画面。针对灯笼遮字和国际出发机位落点的最后调整又做了离线渲染和全套回归。尚未在手机真机上验证帧率和触控。
