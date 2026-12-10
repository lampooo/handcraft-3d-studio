# Handcraft 3D Studio · 四大视觉工艺风格全链路配方（Craft Styles）

本 Skill 支持 **4 套从根源上完全不同的视觉与材质工艺风格**（区别于单纯的灯光/UI 调色板），并与终端交付形态（交互展台、长卷、绘本、探索/解谜玩法、横竖屏宣传片、海报套图）完全解耦。选定风格后，**资产管线、3D 建景语言、灯光大气与宣传片运镜语法**将全链路切换。

---

## 风格总览

| Craft ID | 风格名称 | 视觉标杆 | 适用题材 |
| --- | --- | --- | --- |
| `cardstock` | **水彩卡纸**（默认经典） | [samples/craft-0-watercolor-cardstock.jpg](samples/craft-0-watercolor-cardstock.jpg) | 历史典故、成语故事、传统民间传说、绘本长卷 |
| `papercut` | **镂空纸雕**（光影灯箱） | [samples/craft-1-papercut-lightbox.jpg](samples/craft-1-papercut-lightbox.jpg) | 东方神话、诗词意境、博物馆文创风、节庆贺岁 |
| `clay` | **黏土毛毡**（定格微缩） | [samples/craft-2-clay-felt-diorama.jpg](samples/craft-2-clay-felt-diorama.jpg) | 亲子绘本、动物寓言、温馨童话、定格动画短片 |
| `lowpoly` | **低面微缩**（几何浮岛） | [samples/craft-3-lowpoly-diorama.jpg](samples/craft-3-lowpoly-diorama.jpg) | 建筑/城市/地貌剖面展台、奇幻浮岛、交互小游戏、品牌/科普电影感宣传片 |

> **展示要求**：向用户展示视觉工艺风格供选择时，必须一次性嵌入展示全部 4 张标杆样图（`craft-0-watercolor-cardstock.jpg`、`craft-1-papercut-lightbox.jpg`、`craft-2-clay-felt-diorama.jpg`、`craft-3-lowpoly-diorama.jpg`），缺一不可。

---

## 工艺 0：水彩卡纸（`cardstock`，默认）

参考标杆图：`references/samples/craft-0-watercolor-cardstock.jpg`

### 1. 精灵图集生图 Prompt 规范
- 画风关键词：`hand-painted Chinese children's picture book watercolor illustration, warm paper texture, clean dark-brown ink outlines, vibrant mineral watercolor washes, flat frontal papercraft cutout style, strictly isolated on solid pure magenta #FF00FF background, zero cast shadow, clean grid layout, no text`
- 匾额/碑文一律要求留白，由脚本叠加端正汉字。

### 2. 抠图参数
```bash
uv run --with pillow --with numpy python ~/.agents/skills/handcraft-3d-studio/scripts/extract_sprites.py \
  --craft-style cardstock --config sprite_jobs.json --out-dir ./assets/sprites
```
- 自动保留 `5px` 暖白手剪厚卡纸边（`#f7f0e0`）。

### 3. 3D 场景与材质配方
- **纸片厚度**：`thickness = 0.06 ~ 0.08`，`roughness = 0.88`；
- **建筑画笔**：鳞瓦屋顶、麦草茅屋顶、木筋花窗墙面、波浪叠层远山；
- **桌面与灯光**：暖胡桃木桌 + 柔暖日光/晨光/暮色预设。

---

## 工艺 1：镂空纸雕（`papercut`）

参考标杆图：`references/samples/craft-1-papercut-lightbox.jpg`

### 1. 精灵图集生图 Prompt 规范
- 风格核心：**多层激光精雕镂空纸艺（米白宣纸层 + 朱红/赭红雕花层 + 深棕松柏剪影层）**，边缘极锋利，带精致中式祥云、回纹、花窗镂空孔洞。
- Prompt 模板：
  > `Museum-grade intricate laser-cut papercraft silhouette cutouts for a 3D shadowbox pop-up book. Crafted strictly from layered matte cream-white, deep cinnabar-red, and dark espresso-brown specialty art paper with delicate perforated filigree, cloud scrolls, and lattice cutouts. Crisp flat frontal studio lighting, clean sharp die-cut edges, ZERO drop shadows, arranged neatly in a R×C grid strictly on a uniform solid pure magenta #FF00FF background, no text, no watermark.`
- **关键注意**：所有孔洞/镂空窗格内部必须透出纯品红 `#FF00FF`，这样抠图脚本会自动把所有镂空洞抠成真透明并做去紫溢色，灯光才能真正从镂空处透射并投下雕花阴影！
- **人物五官铁律（严禁无脸白剪影）**：凡含人物的 `papercut` 精灵，Prompt **必须明确要求** `delicate expressive classical Chinese gongbi facial features (clear eyebrows, eyes, nose, mouth, and period-accurate beards/expressions), NEVER blank faceless silhouettes`，抠图后必须放大检查每个人脸五官清晰完整，缺五官即重画。
- **单件彻底独立拆分铁律（严禁合体大背景板）**：人物必须按**单人独立全身立牌**生成（`single standalone full-body figure, zero ground slabs or surrounding trees`），建筑必须为**纯净单体建筑**（`strictly the building only, NO surrounding trees or wide ground`），树木、山石、桥亭、花灯与器物各为独立散件；切忌把多人、树与地台画成一整张卡片。
- **薄切面防双影与通透投影（微缩俯视角适用）**：在 38°–42° 微缩沙盘俯视角下，立牌厚度取 `thickness = 0.026 ~ 0.036`（300g 精致特种纸切边，避免过厚背卡露出黑双影）；立牌正面设为 `castShadow = true, receiveShadow = false`，仅让地面地图长卷接收柔和阴影，确保人物与建筑面容通透明净不被前排阴影遮黑。

### 2. 抠图参数
```bash
uv run --with pillow --with numpy python ~/.agents/skills/handcraft-3d-studio/scripts/extract_sprites.py \
  --craft-style papercut --config sprite_jobs.json --out-dir ./assets/sprites
```
- **严禁加白纸边（自动设置 `rim_px = 0`）**，防止粗白边糊死精致镂空细节。

### 3. 3D 场景、建筑与灯光配方（核心灵魂：暖琥珀背光透射！）
- **地面底图 (`paints-craft.js`)**：底色改为**米白粗纤维特种雕纸 (`#efe3ca`)**，河道改为**镂空层叠波纹线条纸雕**（用多层深浅米白/暖金曲线模拟凹陷水波，而非普通蓝绿水彩），四周点缀朱红雕花纸边层；
- **3D 建筑 (`page-builders.js`)**：
  - 屋顶采用米白锯齿条纹茅草/雕花瓦片，墙体采用**深朱红镂空花格木窗（`alphaTest` 真镂空贴图）**；
  - **必加内部暖灯箱点光源**：在主要建筑内部与远山层叠谷底放置 `THREE.PointLight('#ffbd59', 2.4, 14, 1.4)`，让暖金光线从窗格与层叠山谷背后透射出来！
- **桌面与环境光**：深柚木暗桌面（`deskTint: '#4a2f1d'`, `bg: '#23160e'`），压低正面环境光（`hemiInt: 0.55`），拉强侧逆轮廓暖金光（`rimColor: '#ffcf78', rimInt: 1.35`）与硬朗投影，做出纸雕灯箱的剧场纵深！
- **宣传片转场**：雕花格子窗改用「朱红+米白镂空祥云背光窗」，前景拉幕用巨型多层雕纸祥云与剪影古松。

---

## 工艺 2：黏土毛毡（`clay`）

参考标杆图：`references/samples/craft-2-clay-felt-diorama.jpg`

### 1. 精灵图集生图 Prompt 规范
- 风格核心：**手工超轻黏土（Polymer Clay）+ 针毡羊毛（Needle-felted Wool）定格动画微缩道具**，比例圆润 Q 萌、哑光软陶肌理与细腻指纹/绒毛质感，绝无纸片平涂或黑描边。
- Prompt 模板：
  > `Adorable handmade polymer clay and needle-felted wool miniature figurines and diorama props for a stop-motion storybook (Aardman / Yoshi's Crafted World aesthetic). Chunky rounded cute proportions, soft matte clay with subtle handcrafted fingerprint texture and fluffy wool felt foliage, gentle softbox studio lighting from front-top, NO ink outlines, NO paper border, ZERO cast shadow on background, arranged cleanly in a R×C grid strictly on a uniform solid pure magenta #FF00FF background, no text.`

### 2. 抠图参数
```bash
uv run --with pillow --with numpy python ~/.agents/skills/handcraft-3d-studio/scripts/extract_sprites.py \
  --craft-style clay --config sprite_jobs.json --out-dir ./assets/sprites
```
- **严禁加白卡纸边（自动设置 `rim_px = 0`）**，保留黏土与毛毡柔和自然的真实轮廓；`sprite-card.js` 适当加厚微缩立片（`thickness = 0.12`）并柔和法线强度。

### 3. 3D 场景、灯光与**纯正定格动画动效配方（严禁套用立体纸艺动效！）**
- **动效铁律（核心区隔）**：`clay` **绝不能做成纸片从地面 90° 翻立、60fps 纸偶摇摆、2D 纸片前景拉幕/大花扫镜或双扇推拉花窗/木门**，必须采用纯正 **黏土定格动画（Stop-Motion Claymation，Aardman / LAIKA / 日式羊毛毡定格短片）** 语法：
  1. **12fps 步进抽帧 + 手工捏塑微颤**：在 `addSpritePop(..., { craftStyle: 'clay', stopMotionFps: 12 })` 中自动开启 12fps 拍二时间量化与确定性微幅手捏抖动（Micro Hand-Sculpt Jitter），角色与配件每一拍自带“动画师亲手调整过黏土”的真实手工呼吸感；
  2. **定格 Q 弹生长出场（NO Paper Folding）**：出场时绝不从平躺折起，改为 5 拍离散体积守恒挤压拉伸（`小泥团 → 拉长弹高 1.18× → 压扁回弹 → 稳住`）；优先使用定格专属动作原语 `stop_hop`（离散跳行）、`clay_breathe`（软萌呼吸）、`wiggle_step`（定格歪头/挥爪/舔毛小碎步）；
  3. **棉花球定格炊烟与微缩材质**：草地用羊毛毡纤维噪点草坪，溪水用高光亮面滴胶树脂材质（`roughness: 0.10`），烟雾/水汽使用 `addCottonSmokePuffs()`（默认 12fps 步进上升的蓬松棉球粒子）；
  4. **桌面与灯光**：暖橡木手工桌（`deskTint: '#9c724d'`），柔光箱大面积漫射主光（`hemiInt: 1.12, sunInt: 1.65, sunColor: '#fff4de'`），色彩温暖治愈；
  5. **视频转场与音效（必用 `templates/video/stage-video-stopmotion.example.html`）**：
     - 彻底移除前景 2D 拉幕、巨型贴图斜扫与双扇木窗/花窗；
     - 改用 **定格硬切（Pop Cut + 1 拍微距快门微闪）**、**圆润复古虹膜圈转场（Stop-Motion Iris Wipe）**、**同一摄影棚内实体微距摇移推焦（Macro Dolly）** 与 **逐帧弹现（Pop-on）**；
     - 渲染可传 `--stop-motion-fps 12` 赋予全片统一 12fps 胶片拍二质感（且提速 2.5 倍）；SFX 只使用 `clay_pop`、`felt_brush`、`soft_thud`、`shutter_tick`、`sparkle_chime`，严禁混入翻纸或木窗声。

---

## 工艺 3：低面微缩（`lowpoly`）

参考标杆图：`references/samples/craft-3-lowpoly-diorama.jpg`（完整建景、Nano Banana 3 资产增强与宣传片流水线详见 `references/lowpoly-style-guide.md`）

### 1. 风格核心与适用范围
- **真 3D 几何雕塑感**：摒弃 2.5D 平面纸片立牌与木桌面台座，全部建筑、地形、植被、水体与小角色均以干净棱角分明的 **3D 低面体（Low-Poly）** 构成，整体以**悬空剖面浮岛**漂浮在绘本渐变天空与飘动云海之间；
- **全形态通用**：既可做交互式 3D 城市/自然/科普/品牌微缩展台、多章节浮岛漫游，也可做《纪念碑谷》式等轴正交交互与解谜小游戏，并原生支持导出 16:9 / 9:16 电影级 60fps 宣传片与高清海报。

### 2. 材质与资产双模式管线
- **纯代码零依赖模式（开箱即用）**：直接复用 `templates/core/lowpoly-kit.js`（剖面浮岛、建筑体块、无黑烟 GLSL 体积火焰/圣火炬、动态流体/熔岩/温泉、星夜发光水晶与星河）+ Web Audio 五声音阶交互音景，**不需要生成 `#FF00FF` 品红底 2D 精灵图**；
- **Nano Banana 3 可选增强模式**：若环境配置了 `GEMINI_API_KEY`，可用 `scripts/generate_assets_nb3.py` + `templates/lowpoly/assets.js` 一键增强 1:1 像素对齐 PBR 贴图（Albedo / OpenGL Normal / Roughness）、4:1 建筑装饰条 Trim Sheet、原生 RGBA 透明贴花/视差云海/UI 徽章、2K 16:9 绘本昼夜天空，以及 **2K 透明烫金电影主标题卡**（搭配 `PMREMGenerator` 柔光环境与 `toneMapped: false` + `toSRGB` 天空精确还原）。

### 3. 3D 动效、光影与宣传片语法（严禁套用纸片翻折或 12fps 抖动！）
- **双态昼夜氛围**：原生支持白昼暮光（紫金渐变）↔ 星夜荧光（深靛星河 + 村落暖灯窗格 + 发光水晶/岩浆）一键平滑切换；
- **丝滑 60fps 建筑机械与运镜**：采用阻尼 90° 旋转、垂直滑升、地底涌现、柔和推拉镜（`zoomDrift`）与 360° 环绕运镜（`orbitReveal`）；严禁套用纸片 90° 翻立、木窗拉幕或 12fps 抽帧抖动；
- **宣传片双路径产出**：
  - 交互展台/多幕故事/小游戏推荐接入 `templates/lowpoly/trailer-director.js`（`?trailer=1` 纯净无 UI 导演模式），通过 **`ego-browser` 60fps 音画同步实机录屏** → `ffmpeg` `fadeblack` 叠化 + 深色压光 + 2K 透明烫金主标题定格 + Pixabay 免版权 BGM 混音（详见 `references/lowpoly-style-guide.md`）；
  - 纯动画沙盘也可走 `templates/video/stage-video-lowpoly.example.html` + `scripts/render_video.py` 确定性逐帧合成。

