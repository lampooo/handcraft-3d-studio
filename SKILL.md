---
name: handcraft-3d-studio
description: "通用 3D 手工微缩视觉创作工坊。以四大视觉工艺风格（水彩卡纸、镂空纸雕、黏土毛毡、低面微缩）为内核，一次建景、全形态复用输出：(A) 交互式 3D 微缩场景/展台/交互体验、(B) 多页 3D 立体有声绘本、(C) 16:9 横屏与 9:16 竖屏电影级宣传片、(D) 高清海报与小红书 3:4 套图。适用于 3D 视觉场景、低面体浮岛、微缩动画、互动小游戏、立体书、雕纸灯箱、黏土微缩、品牌/产品故事展台、科普微缩图解及配套短片与社媒海报。"
---

# Handcraft 3D Studio · 通用 3D 手工微缩视觉创作工坊

本 Skill 将 **「视觉工艺风格内核」** 与 **「终端交付形态」** 解耦，让任意主题（品牌故事、产品发布、科普图解、城市/建筑微缩、奇幻浮岛、交互小游戏、历史典故、儿童绘本、节日贺卡）只需完成一次 3D 建景，即可无缝派生 4 种专业交付物：

| 交付形态 | 适用场景 | 复用模板与工具 |
| --- | --- | --- |
| **Mode A · 交互式 3D 微缩展台 / 滚动长卷 / 交互体验** | 单幕交互展台（产品/品牌/科普/建筑浮岛）、**多章节垂直滚动长卷沙盘**，或基于 `lowpoly` 风格的**互动漫游/解谜小游戏** | `templates/core/` + `templates/scene/` 或 `templates/lowpoly/` |
| **Mode B · 多页 3D 立体有声绘本** | 历史典故、儿童寓言、连续多章节交互有声故事书 | `templates/core/` + `templates/storybook/` + `generate_narration.py` |
| **Mode C · 横竖屏电影级宣传片** | 16:9（公众号/B站/YouTube）或 9:16（抖音/视频号/小红书）宣传片、游戏实机预告与开场动画 | `templates/video/` 或 `templates/lowpoly/trailer-director.js` + Pixabay BGM + `ffmpeg` / `render_video.py` |
| **Mode D · 高清海报与小红书 3:4 套图** | 1242×1656 小红书图文套图、16:9 横版海报、9:16 竖版封面、昼夜双生 KV | `templates/poster/` + `render_posters.py` |

四大内置视觉工艺风格（详见 `references/craft-styles.md`，含标杆样图）：
1. **`cardstock`**（水彩卡纸 · 剪纸立体书）— 默认推荐，温暖宣纸水彩 + 5px 暖白手剪边 + 真实 3D 折叠结构
2. **`papercut`**（镂空纸雕 · 光影灯箱）— 电影级深景深纵深 + 内部暖琥珀背光 + 0px 锐利镂空边缘
3. **`clay`**（黏土毛毡 · 定格微缩）— 治愈系软陶指纹质感 + 羊毛毡草地 + 棉花球炊烟 + 12fps 拍二定格
4. **`lowpoly`**（低面微缩 · 几何浮岛）— 真 3D 低面体建筑积木 + 悬空剖面浮岛 + 暮光/星夜双态大气 + 可选 Nano Banana 3 PBR/2K 增强 & 60fps 实机电影宣传片（详见 `references/lowpoly-style-guide.md`）

---

## 核心铁律（Hard Rules）

1. **不可绕过的启动硬闸门（STOP GATE · 无论制作什么必须先执行）**：
   - 收到任何创作请求后，**哪怕用户在首句已经提到了某个风格词或明确了主题，第一轮回复也严禁创建目录、严禁写任何代码、严禁调用任何生图/构建脚本**；
   - **必须先做两件事，且全部合在第一轮一次完成**：
     1. 在正文里一次性用 Markdown 嵌入展示 `references/samples/` 下**全部 4 张风格设计样图**（缺一不可）；
     2. 紧接着强制弹出一次 `AskQuestion`，**必问两题**：① 选择视觉风格（4 选 1）；② 是否需要使用生图工具让画面更精致（3 选 1：Nano Banana / GPT-image / 纯代码生成）；若交付形态尚未明确，在同一次弹窗里顺带勾选交付形态。
   - **必须停下来等待用户选择完成**，才允许进入后续策划、生图与建景。
2. **策划/分镜确认闸门**：拿到 Step 1 全部选择后，在动工生图或写代码前，必须先给出视觉方案/分镜/机位清单，通过 `AskQuestion` 经用户明确确认后再开始动工。
3. **单件彻底独立拆分、清晰五官与精灵质检铁律**：
   - **严禁把多个人物、树木、器物与地台合成一整块大背景板**：人物一律按**单人独立全身立牌**生成，建筑为**纯净单体建筑**（不附带连体树林与大块地面），树木、山石、桥亭、花灯、器物、花丛与祥云均为独立散件，各自拥有独立的 `(x, z)` 地面坐标、投影与微动效；
   - **人物五官清晰铁律（严禁无脸白剪影）**：任何工艺（含 `papercut` 镂空纸雕）中的人物都必须具备清晰的工笔/手绘眉眼鼻嘴与表情神态，严禁空白人脸；
   - **三档画面资产生成解法（执行前必问，全不可用自动纯代码兜底）**：
     - **方案 1 · Nano Banana（Google 系）**：支持 **配 `GEMINI_API_KEY` 直连**（`scripts/generate_assets_nb3.py`，精准控制透明 RGBA / 1:1 PBR 法线粗糙度 / 4:1 Trim / 2K 绘本天空与烫金标题卡）或 **本机 `agy` CLI 免配 Key**（委托内置 `image-generator` 子代理）；
     - **方案 2 · GPT-image（OpenAI 系）**：支持 **配 `OPENAI_API_KEY` 直连**（`scripts/generate_assets_gpt_image.py`，支持原生透明底与精细质感）或 **本机 `codex` CLI / 客户端内置生图工具**（如 Cursor `GenerateImage`、生图 MCP，免配 Key）；
     - **方案 3 · 纯代码生成（零依赖兜底）**：不调用任何外部生图 API 或 CLI，100% 走内置程序化引擎（`cardstock`/`papercut`/`clay` 走 `references/procedural-craft-sprites.md` + `templates/core/craft-artist.js`；`lowpoly` 走 `templates/core/lowpoly-kit.js`）。若前两种方案在本机既无 Key 也无对应 CLI/内置工具，如实告知并一键无痛切回纯代码生成，绝不卡死流程。
   - **抠图与目检规范**：用 2D 图集生图（`cardstock`/`papercut`/`clay`）时采用纯品红 `#FF00FF` 底或原生透明底，严禁 AI 直接画汉字（牌匾留白后用系统字体绘制）；抠图必须传 `--craft-style <id>` 并用 `Read` 目检 `_qa_grid.png`（核查五官完整、无孔洞残底、无碎片）。
4. **物理防呆、工艺动效分流与滚动长卷范式**：严守 `references/scene-craft-rules.md` 全部铁律：
   - 局部 `bridge` 拱高、人车相位绑定、朝向一致、特效高度合理、多帧实拍审图；严禁脚底白色底条与地面光圈；
   - **历史/多章节不擅自合并 & 极简克制 UI**：历史朝代、系列章节等题材未经用户同意严禁擅自合并，每一章节展现专属名场面；**滚动长卷网页默认采用「微缩俯视长卷推进 + 按纵深 Z 坐标波浪式逐件 90° 弹性弹立/折倒」动效**，界面默认极简（仅留标题 + 左侧信息介绍卡 + 右侧滚动刻度尺），**不未经要求堆砌 360° 赏析、近观聚焦按钮或对比总表弹窗**；
   - **黏土毛毡（`clay`）严禁套用立体纸艺动效**：禁止纸片铰链翻折、2D 纸片拉幕/扫镜、推拉木窗、俯拍沙盘与翻纸声，必须采用平视微距三脚架 + 24fps 容器 12fps 拍二 + 非循环剧情时间轴（`timeline` + 多姿态替换帧 `poses`）+ `collectTimelineSfxCues` 帧级动作拟音。
5. **大体量先出 10 秒样片闸门 & 选歌闸门**：
   - 凡涉及**大体量多章节/多朝代滚动长卷（≥6 幕）**，推荐先用 2–3 个代表章节做出 **10 秒高清样片 / 最小可滚原型** 供用户确认动效、构图与独立拆分质感后再全量铺开；
   - 凡出宣传片，必须先渲染 10 秒 SFX 底片，并用 `fetch_pixabay_bgm.py` 抓取至少 3 首无 `Content ID Registered` 的免版权音乐生成试听对比片，等用户选定曲目后再出完整成片。
6. **真浏览器 WebGL 实拍验收与防缓存**：本地预览服务应带 `Cache-Control: no-store` 响应头，ES Module 导入与 `manifest.json` 贴图加统一 `?v=` 版本号，页面加 `<link rel="icon" href="data:,">`，杜绝刷新命中旧版 JS 报错；交付前必须用 Playwright 真实 Chrome（`channel="chrome"` + `--use-gl=angle --enable-webgl --ignore-gpu-blocklist`）零报错截图 + `Read` 审图验收。

---

## 标准 6 步通用工作流

### Step 1：强制启动闸门 — 展示 4 张风格设计样图 + 一次弹窗锁死风格与生图方案（不可跳过！）

> **HARD STOP RULE**：无论用户首句怎么写、准备制作什么内容，本步**无条件强制执行**，严禁因用户提过某个风格词而跳过。完成本步前不得建目录、不得写代码、不得生成任何文件。

1. **正文必展全部 4 张设计样图（缺一不可）**：
   在调用 `AskQuestion` 之前，必须在对话正文里一次性用 Markdown 嵌入展示 `references/samples/` 下的全部 4 张风格标杆样图，并简述各自特点：
   - `cardstock` — 水彩卡纸（默认推荐）：`<skill目录>/references/samples/craft-0-watercolor-cardstock.jpg`
   - `papercut` — 镂空纸雕：`<skill目录>/references/samples/craft-1-papercut-lightbox.jpg`
   - `clay` — 黏土毛毡：`<skill目录>/references/samples/craft-2-clay-felt-diorama.jpg`
   - `lowpoly` — 低面微缩：`<skill目录>/references/samples/craft-3-lowpoly-diorama.jpg`
2. **强制同一次 `AskQuestion` 必问以下问题（省一轮对话，但绝不可漏问）**：
   - **必问题 1 · 选择视觉工艺风格（单选）**：`cardstock（水彩卡纸）` / `papercut（镂空纸雕）` / `clay（黏土毛毡）` / `lowpoly（低面微缩）`
   - **必问题 2 · 是否需要使用生图工具让画面更精致（单选）**：
     - `Nano Banana（Google 系：支持配 GEMINI_API_KEY 或本机 agy CLI 免 Key，推荐）`
     - `GPT-image（OpenAI 系：支持配 OPENAI_API_KEY 或本机 codex CLI / 客户端内置生图工具）`
     - `不用生图工具，直接纯代码生成（零生图依赖）`
   - **条件必问题 3 · 交付形态（若首句未明确，一并放入同一次弹窗，支持多选）**：
     - 交互式 3D 微缩场景/展台/互动体验（Mode A）
     - 多页 3D 立体有声绘本（Mode B）
     - 横屏 16:9 / 竖屏 9:16 电影级宣传片（Mode C）
     - 高清海报 / 小红书 3:4 多图套图（Mode D）
3. **拿到用户回复后的静默检测与分流**：
   - **选了 Nano Banana**：静默检测环境变量/`.env` 是否有 `GEMINI_API_KEY`，以及本机是否有 `command -v agy`；若两者俱无，清晰引导任选其一（配置 `GEMINI_API_KEY` 或登录 `agy` CLI），并允许一键回退至纯代码生成；
   - **选了 GPT-image**：静默检测环境变量/`.env` 是否有 `OPENAI_API_KEY`、本机是否有 `command -v codex` 或当前客户端是否已挂载内置生图工具（如 Cursor `GenerateImage` / 生图 MCP）；若均不可用，清晰引导配置或一键回退至纯代码生成；
   - **选了纯代码生成**（或上述生图方式均不可用）：直接走零依赖纯代码管线。
4. **（仅选了 Mode B 有声书或 Mode C 口播视频时追问）配音引擎与分流流程**：
   - **第一步：询问配音引擎（锁定原文，禁止意译）**。弹窗选项必须保留 `edge-tts` 与 `Fish Audio` 原名，**严禁将 `edge-tts` 擅自改写为「内置中文朗读」「系统朗读」或「默认中文语音」**：
     - `edge-tts（免费免 Key，微软神经网络语音，推荐）`
     - `Fish Audio（拟人情感更强，需本机配置 FISH_API_KEY）`
     - `仅保留文字（无需配音）`
   - **第二步：按用户所选引擎分流处理**：
     - **分支 A · 若用户选了 `edge-tts`**：
       1. 先用小标题 **`edge-tts 配音试听`** 展示 4 个推荐音色。**注意 Codex/IDE 聊天区无法直接点击 `.mp3` 试听**，因此必须同步为用户打开离线试听页 `<skill目录>/references/samples/voices/audition.html`（优先在系统默认浏览器 `open .../audition.html` 或 Codex 内置浏览器 `open-in-app-browser` 中打开，确保用户点一下就能真听见声音；同时列出 4 条 `.mp3` 路径备查，也可按需用 `generate_narration.py --audition-dir <dir> --audition-text "<首句>"` 现合成）；
       2. 随后**再弹出一次音色选择弹窗**，让用户在 4 个音色中四选一：`zh-CN-YunjianNeural（温暖稳重故事叔叔，推荐）`、`zh-CN-XiaoxiaoNeural（亲切温柔绘本姐姐）`、`zh-CN-XiaoyiNeural（轻快活泼童趣女声）`、`zh-CN-YunxiNeural（清朗阳光叙事男声）`。
     - **分支 B · 若用户选了 `Fish Audio`**：
       1. 先静默检查当前环境变量或工作区 `.env` 中是否已配置 `FISH_API_KEY`；
       2. 若未检测到 `FISH_API_KEY`，**必须清晰引导用户如何获取与配置 Key**（登录 `https://fish.audio/` → API Keys 页面创建密钥 → 给出 `export FISH_API_KEY="你的密钥"` 或写入项目 `.env` 两种配置方式，并告知可填写自定义音色 `reference_id` 或直接使用默认推荐音色 `974cff79957e4b96b13256d90df4ff11`），等用户配置完成确认后再继续。

### Step 2：视觉策划与分镜/机位规划（确认闸门）

先读取 `references/craft-styles.md` 与 `references/scene-craft-rules.md`，向用户呈现一份精炼策划稿：
- **Mode A（交互展台）**：主舞台布局、3 个镜头书签、点击热区卡片文案、手绘精灵清单；
- **Mode B（立体绘本）**：3–4 篇章地貌、逐页 3 段正文与左右页 3D 画面、精灵清单；
- **Mode C（宣传片）**：画幅（16:9 / 9:16）、分幕节奏与标志性转场；
- **Mode D（海报/小红书）**：套图张数（建议 4–6 张）、每张画幅、机位与封面/卡片文案。

用 `AskQuestion` 确认「方案通过，开始制作 / 需要调整细节」后再进入 Step 3。

### Step 3：按选定解法生产视觉资产与音频

根据 Step 1 用户选定的 **画面资产生成解法** 与 **视觉工艺风格** 自动分流：

- **解法 1 · Nano Banana（Google 系：配 Key 或 `agy` CLI）**：
  - **配 `GEMINI_API_KEY` 直连**：编写项目级 `jobs.json`，运行 `scripts/generate_assets_nb3.py --jobs ./jobs.json --out-dir ./assets`；
    - 选 `cardstock` / `papercut` / `clay` 时：生成单件精灵图集（可优先用原生 `transparent: true` 或 `#FF00FF` 底 + `extract_sprites.py --craft-style <id>` 精抠）；
    - 选 `lowpoly` 时：生成 1:1 像素对齐 PBR（Albedo / OpenGL Normal / Roughness）、4:1 Trim Sheet、RGBA 贴花/云海、2K 16:9 绘本天空及 2K 透明烫金标题卡，并自动更新 `assets/manifest.json`（详见 `references/lowpoly-style-guide.md`）。
  - **本机 `agy` CLI 免配 Key**：使用 `agy --print "Use the built-in image-generator subagent (invoke_subagent) to generate one image: <prompt>. Return the exact saved file path and stop." --effort low --print-timeout 10m` 委托内置 `image-generator` 子代理生成并拷贝至项目 `./assets/`（严禁要求主代理直接调 `generate_image`）。
- **解法 2 · GPT-image（OpenAI 系：配 Key 或 `codex` CLI / 客户端内置生图）**：
  - **配 `OPENAI_API_KEY` 直连**：复用同一份 `jobs.json`，运行 `scripts/generate_assets_gpt_image.py --jobs ./jobs.json --out-dir ./assets`（支持原生 `background: "transparent"` 与自动刷新 `manifest.json`）；
  - **本机 `codex` CLI 或客户端内置生图工具（如 Cursor `GenerateImage` / 生图 MCP）**：直接调用对应 CLI 或内置工具按所选风格 Prompt 生成资产；若产出为 `#FF00FF` 品红底图集，再用 `scripts/extract_sprites.py --craft-style <cardstock|papercut|clay>` 精抠（`cardstock` 自动 `rim_px=5`，`papercut`/`clay` 自动 `rim_px=0`）。
- **解法 3 · 纯代码生成（零生图依赖，或上述均不可用时的通用兜底）**：
  - 选 `cardstock` / `papercut` / `clay`：**先读 `references/procedural-craft-sprites.md`**，复用 `templates/core/craft-artist.js`（`createCardstockArtist` / `createPapercutArtist` / `createClayArtist`）绘制全部透明底单件精灵，可运行时转 `CanvasTexture` 或离线导出 PNG 与 `_qa_grid.png`；
  - 选 `lowpoly`：直接进入 Step 4 用 `templates/core/lowpoly-kit.js` 程序化构建真 3D 低面体建筑、剖面浮岛、体积光与角色。
- **共同必做质检**：无论走哪种解法，所有生成的精灵图集、PBR 贴图与透明标题卡均必须用 `Read` 目检（确认无错字、透明边缘干净、人物五官清晰、无截断或残底）。
- **（按需）生成配音与实测时间戳**：若含 Mode B 朗读或 Mode C 口播，运行 `scripts/generate_narration.py`（详见 `references/voices-guide.md`）。

### Step 4：搭建共享 3D 微缩场景核心

在目标项目目录中搭建扁平且自包含的 3D 工程：
- **复制共享核心**：将 `templates/core/` 下全部文件（`lib/`、`sprite-card.js`、`paints-craft.js`、`craft-artist.js`、`themes.js`、`actor-choreo.js`）复制到项目根目录；
- **按主形态装配入口**：
  - **Mode A（交互展台 / 探索与解谜体验）**：
    - `cardstock` / `papercut` / `clay`：复制 `templates/scene/`（`index.html`、`stage-scene.js`、`scene-data.example.js` → `scene-data.js`、`scene-builder.example.js` → `scene-builder.js`）；
    - **`lowpoly`（低面微缩）**：复制 `templates/core/lowpoly-kit.js` + `templates/lowpoly/`（`stage-lowpoly.js`、`assets.js`、`trailer-director.js`、`index.html`），按 `references/lowpoly-style-guide.md` 搭建剖面浮岛、昼夜双态大气及可选互动机关/等轴视觉错觉。
  - **Mode B（立体绘本）**：复制 `templates/storybook/`（`index.html`、`popup-book.js`、`story-data.example.js` → `story-data.js`、`page-builders.example.js` → `page-builders.js`），编写全书 3D 分页与机关动画；
- **材质氛围微调（可选）**：`themes.js` 的 7 套氛围色板可在同一工艺之上实时切换昼夜/季节光影（详见 `references/themes-guide.md`）。

### Step 5：按需派生宣传片（Mode C）与海报套图（Mode D）

两项均直接复用 Step 4 的同一套 3D 舞台，**零重复建模**：

- **派生宣传片（Mode C，详见 `references/video-and-music-guide.md` 与 `references/lowpoly-style-guide.md`）**：
  1. **按风格选择对应视频路径与模板**：
     - `cardstock` / `papercut` → 复制 `templates/video/stage-video.example.html`；
     - **`clay`（黏土毛毡）→ 必用 `templates/video/stage-video-stopmotion.example.html`**（纯定格硬切 / 12fps 拍二 / 非循环剧情表演 + 自动动作拟音 / 缝线奶油卡片，渲染加 `--stop-motion-fps 12`）；
     - **`lowpoly`（低面微缩）→ 支持双路径**：
       - **60fps 实机电影模式（推荐，适合交互展台/多幕浮岛/小游戏）**：引入 `templates/lowpoly/trailer-director.js`（`?trailer=1` 纯净无 UI），用 `ego-browser` 锁定 `1920×1080` 或 `1080×1920` 实机录制（先点击解锁 Web Audio），先出 5s 小样确认，再走 Pixabay 选歌 + `ffmpeg` 60fps `fadeblack` 叠化 + 深色压光与 2K 透明烫金主标题卡 + 立体声混音（完整细节见 `references/lowpoly-style-guide.md`）；
       - **离线确定性动画模式**：复制 `templates/video/stage-video-lowpoly.example.html` + `scripts/render_video.py`。
  2. 先渲染 10 秒 SFX 底片：
     ```bash
     uv run --with playwright --with numpy python ~/.agents/skills/handcraft-3d-studio/scripts/render_video.py \
       --stage-url "http://127.0.0.1:8765/<project>/video/stage_10s.html?aspect=16:9" \
       --aspect 16:9 --duration 10 \
       --sfx-cues ./video/sfx_10s.json \
       --out-prefix ./outputs/sample-10s
     ```
  2. 运行 `scripts/fetch_pixabay_bgm.py` 抓取 3 首无 `Content ID` 免版权参考曲并自动混出 3 版 10 秒对比试听片，用 `AskQuestion` 请用户选歌；
  3. 按选中曲目的 `music_catalog.json` 能量峰值对齐转场高潮，渲染 20s / 38s 完整版 MP4 + 纯净 SFX 版 + QA 联系表。

- **派生高清海报 / 小红书 3:4 套图（Mode D，详见 `references/poster-export-guide.md`）**：
  1. 复制 `templates/poster/stage-poster.example.html` 到 `<project>/poster/stage.html`，编写 `poster/shots.json`（每张独立设定画幅、机位、时间点、封面标题或内页叙事卡片）；
  2. 运行批量出图脚本：
     ```bash
     uv run --with playwright --with pillow python ~/.agents/skills/handcraft-3d-studio/scripts/render_posters.py \
       --stage-url "http://127.0.0.1:8765/<project>/poster/stage.html" \
       --shots ./poster/shots.json \
       --out-dir ./outputs/posters
     ```

### Step 6：多端真机实拍验收与交付

1. 用本地 HTTP 服务（如 `python3 -m http.server 8765`）启动预览，严禁用 `file://` 打开 ES Module；
2. 网页形态用 Playwright（Chrome WebGL）验证 **0 控制台报错 + 桌面端与手机竖屏截图 + 含移动过桥/推车场景的多帧连拍**；
3. 视频与海报形态必须用 `Read` 逐张/拼图目检 `*_qa_grid.jpg` 与核心单张封面，确认无穿模、无遮挡、无黑帧、无汉字乱码；
4. 清理临时草稿目录后，向用户交付可直接访问的本地预览地址、成片 MP4 路径与海报/套图文件清单。
