# 低面微缩风格（`lowpoly`）全链路建景、资产增强与宣传片指南

`lowpoly`（**低面微缩**）是 `handcraft-3d-studio` 的第 4 种通用视觉风格，以**「真 3D 几何雕琢 + 悬空剖面浮岛 + 绘本暮光/星夜双态大气 + 体积光/荧光细节」**为核心语言。它与交付形态完全解耦，可自由制作：
- **交互式 3D 微缩展台 / 城市建筑 / 科普地貌剖面 / 品牌浮岛**（Mode A）
- **多章节 3D 浮岛漫游 / 立体故事场景**（Mode A / B）
- **交互式探索或视觉错觉解谜小游戏**（Mode A 交互扩展）
- **16:9 横屏 & 9:16 竖屏电影级宣传片**（Mode C）
- **高清昼夜双生海报与社媒 KV 套图**（Mode D）

---

## 一、视觉与渲染基线（纯代码即可出大片）

1. **悬空剖面浮岛（零桌面台座）**：
   - 使用 `templates/core/lowpoly-kit.js` 的 `createCutawayIsland()` 构建阶梯岩石/玄武岩剖面浮岛，底部自然悬空在渐变绘本天空与飘动低面体云海之中，不放木桌面；
   - 善用高饱和点缀色与沉稳建筑底色形成高级对比（如暖砂岩 + 松石绿 + 陶土红 + 鎏金，或雪白 + 冰蓝 + 暖灯琥珀）。
2. **机位选择**：
   - **自由赏析展台 / 沙盘**：`PerspectiveCamera(35°)` + 阻尼 `OrbitControls`（`templates/lowpoly/stage-lowpoly.js`）；
   - **纪念碑几何美学 / 视觉错觉交互**：严格 45° `OrthographicCamera`（置于 `target + (34, 34, 34)`），交互时锁定正交角，赏析或通关时平滑解锁 `OrbitControls` 360° 揭秘。
3. **昼夜双态一键切换（核心氛围灵魂）**：
   - 白昼（Day）：紫金/暮光渐变天空 + 温暖斜射主光 + 清澈阴影；
   - 星夜（Night）：深靛蓝星河天空 + 建筑小窗分组错峰点亮暖黄灯火 + 发光熔岩/热泉/夜晚专属半透明荧光水晶路径，给观众强烈的「魔幻时刻」情绪冲击。
4. **体积火焰与角色仪式防呆**：
   - 使用 `createSacredFlame({ showBowl: false, lightScale })` 可复用同一套 GLSL FBM 黑体色体积火焰到火炬、灯柱或篝火；
   - 若涉及角色抵达终点/圣坛的庆祝动画，**严禁在角色脚下原地喷出大火盆 + 浓黑烟（视觉上像原地自焚）**，应改为**「台座悬浮圣物/火炬 → 角色面向镜头拿起高举过头顶 + 脚下轻柔旋转符文光环 + 顶部轻盈上升火星」**。
5. **交互机关可玩性防呆（用于交互展台或解谜玩法时）**：
   - 旋转机关把手：桥身会旋转遮挡时使用**对称双转轮（`dualHandle: true`）**，确保任意角度都有正面暴露可点的金色转轮；
   - 垂直升降机关：将带上下箭头与标志性三点纹的金色滑块安装在面向相机的**暴露侧面（如 `+X` 侧）**并配垂直金色导轨，同时支持点击与上下拖拽；
   - 门拱与装饰物：避免在角色必经之路正前方放置过高实心门楣遮挡小人身影；
   - **严格正交视觉错觉接缝公式**：当两块物理分离的砖块满足 \(B - (A + \vec{d}) = k(1, 1, 1)\)（\(k \neq 0\) 且相机沿 `(1,1,1)` 方向正交观察）时，在屏幕像素上严格重合，角色过缝时于中点 `u = 0.5` 做坐标无感瞬移即可实现零破绽跨空行走。

---

## 二、可选增强：三档画面资产管线（Nano Banana / GPT-image / 纯代码）

`lowpoly` 风格默认 **100% 纯代码零外部图片即可高质量运行**；若在 Step 1 选择了生图增强，可用同一份 `jobs.json` 清单无缝对接 `templates/lowpoly/assets.js`，将质感一键升维至电影级绘本 3D：

- **方案 1 · Nano Banana（Google 系）**：
  - 配 `GEMINI_API_KEY` → 运行 `scripts/generate_assets_nb3.py --jobs ./jobs.json --out-dir ./assets`（全参数精控）；
  - 免配 Key（本机已装 `agy` CLI）→ 通过 `agy --print` 委托内置 `image-generator` 子代理（`invoke_subagent`）生成并拷贝到 `./assets/`。
- **方案 2 · GPT-image（OpenAI 系）**：
  - 配 `OPENAI_API_KEY` → 运行 `scripts/generate_assets_gpt_image.py --jobs ./jobs.json --out-dir ./assets`（复用同一份 `jobs.json`，原生支持 `background: "transparent"` 与自动刷新 `manifest.json`）；
  - 免配 Key（本机 `codex` CLI 或客户端内置生图工具）→ 直接委托调用。
- **方案 3 · 纯代码生成（零依赖兜底）**：跳过全部生图步骤，直接由 `lowpoly-kit.js` 程序化渲染；以上生图路线不可用时无痛兜底。

1. **6 类推荐增强资产**（配 Key 路线可全量自动批产）：
   - **1:1 像素对齐 PBR 贴图**：先生成 `pbr/<mat>_albedo.png`（锁定 HEX 色值），再将其作为 `refs` 图生图依次生成 `pbr/<mat>_normal.png`（OpenGL 格式）与 `pbr/<mat>_roughness.png`（灰度粗糙度）；
   - **4:1 建筑装饰条（Trim Sheet）**：`trim/<name>_albedo.png`，用于石块腰线与浮雕饰带；
   - **原生 RGBA 透明贴花 / 徽章**：传 `transparent: true`（`background: "TRANSPARENT"`），零抠图生成符文踏板、章节印章与勋章；
   - **2K 16:9 绘本昼夜天空板**：`sky/sky_day_bg.png`、`sky/sky_night_bg.png`，外加 `sky/sky_clouds_layer.png`（2K RGBA 透明飘动云海层）；
   - **2K 透明烫金电影主标题卡**：用于宣传片片尾定格（`aspect: "16:9"`, `size: "2K"`, `transparent: true`），严禁出现多余背景框或拼写错误，生成后必须 `Read` 目检。
2. **渲染器与避坑铁律**：
   - 用 `PMREMGenerator` + `RoomEnvironment` 给场景挂 `environmentIntensity = 0.34` 的柔光环境，金属转轮与 PBR 法线凹凸才能自然泛光；
   - 天空背景板着色器设 `toneMapped: false`，并在片段着色器里做线性→sRGB 还原 `pow(max(c, 0.0), vec3(1.0 / 2.2))`，避免 ACES 色调映射把绘本紫金天空压灰发暗；
   - macOS Python 调用 Gemini API 时优先加载 `/etc/ssl/cert.pem` 证书；遇 503 限流时自动退避重试并在第 3 次将 `thinkingLevel` 从 `HIGH` 降级至 `MEDIUM`；
   - AI Studio 公开端点不要传不兼容的 `imageOutputOptions`，使用标准 `imageConfig: { aspectRatio, imageSize, background }`。

---

## 三、电影级宣传片产出流水线（16:9 横屏 & 9:16 竖屏通用）

`lowpoly` 风格天然适合出高品质 60fps 实机电影宣传片，提供**两条互补路径**：
- **路径 1（推荐，交互场景/游戏/多幕动态故事）**：`?trailer=1` 纯净导演模式 + **`ego-browser` 60fps 实机录屏** + `ffmpeg` 精剪 + Pixabay BGM 混音；
- **路径 2（确定性纯动画短片）**：复用 `templates/video/stage-video-lowpoly.example.html` + `scripts/render_video.py` 逐帧离线合成。

### 路径 1 标准作业步骤（已实战跑通，避开全部深坑）

1. **接入纯净导演模式（零侵入）**：
   - 引入 `templates/lowpoly/trailer-director.js` 的 `attachTrailerDirector({ renderer, camera, controls, audio })`；
   - 访问 `http://127.0.0.1:<port>/?trailer=1` 自动隐藏全部 HUD/按钮/弹窗，暴露 `window.__TRAILER__`（`startRecording` / `stopAndDownload` / `orbitReveal` / `zoomDrift`）；
   - 若项目带 Web Audio 交互音效，将所有音效节点统一路由到总 `GainNode` 并通过 `MediaStreamAudioDestinationNode` 提供 `audio.getCaptureStream()`，即可原声同步进录制流。
2. **用 `ego-browser` 锁定分辨率 60fps 实机录屏**：
   - 横屏锁定 `1920×1080`、竖屏锁定 `1080×1920`（`page.cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })`）；
   - **必做避坑 #1（防 0 字节静音卡死）**：调用 `startRecording()` 之前，必须先执行一次真实手势点击 `await page.mouse.click(80, 80, { label: 'unlock web audio' })` 解锁 `AudioContext`，否则挂了 suspended 音轨会让 `MediaRecorder` 录出 0 字节；
   - **必做避坑 #2（防大文件下载取消）**：`trailer-director.js` 已将 `URL.revokeObjectURL` 延长至 60 秒；若要连录多幕（每幕 >10MB），建议分幕控制单次下载，避免浏览器拦截连续多文件下载；
   - **推荐先出 5 秒小样确认画质与节奏**，用户拍板后再扩拍 25–35 秒多幕完整正片（如：开场慢推镜 → 核心交互/地貌亮点 → 昼夜魔幻切换 → 360° 环绕运镜揭秘 → 2K 透明烫金主标题定格）。
3. **Pixabay 免版权选歌与 `ffmpeg` 电影级合成**：
   - 用 `ego-browser` 到 Pixabay Music 按题材搜 2–3 个风格方向（如 `ethereal magical ambient` / `ancient temple mystical` / `cinematic atmospheric inspiring`），列真实曲目试听链接请用户挑选；
   - 下载选定 MP3 后，用 Python 计算每 4 秒 RMS 能量曲线挑出起承转合最贴合片长的黄金乐段；
   - 用 `ffmpeg` 将 VFR `.webm` 转为严格 60fps CFR 中间件，用 `0.50s` `xfade=transition=fadeblack` 丝滑衔接多幕；片尾 3.5–4.0 秒叠入 `42%–46%` 深色暗化压光层（如 `#12081e`）+ Nano Banana 3 2K 透明烫金主标题卡；
   - 游戏原声交互音效与 Pixabay BGM 立体声平衡混音（前景 SFX 清晰可辨、BGM 柔和托底，用 `alimiter=limit=0.95` 防爆音，最终均值响度控制在约 `-18 ~ -15 dB`、峰值 `<-2 dB`）；
   - 成片抽 4–6 张全片关键帧用 `Read` 逐张验收无穿模、无文字遮挡、标题清晰后交付！
