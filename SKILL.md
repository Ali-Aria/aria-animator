---
name: aria-animator-v2
description: 阿梨动画机 2.0，使用 Remotion 制作或修改可编辑的 2D 动画讲解视频（覆盖整期制作、局部改版和片段 demo），在写稿阶段安排叙事节奏、观察停顿与主持人镜头，再约束画面排版留白、动效缓动、口播同步截图框选、长静止检查、豆包 TTS 2.0 配音、字幕、自动音效和 Kinetograph 导出验收。适用于新闻解读、技术讲解、软件操作、产品演示，以及节奏平、画面拥挤像 PPT、镜头死板或动效不足的修订。
---

# 阿梨动画机 2.0

安装时按 [首次使用引导](references/first-use.md) 选择或复用保存目录，检查[项目依赖](references/shared-dependencies.md)。本版独立安装在 aria-animator-v2，不覆盖 aria-animator。共享库中的豆包凭证只在本机读取，安装不调用合成。已有项目沿用其版本、素材与目录。

制作遵循[确认节点](references/review-checkpoints.md)，依次确认口播、选择风格帧、确认完整低清预览。沿用已获批准和明确跳过的范围。默认纯动画，主持人仅指用户提供并要求使用的现成人物素材，无素材时用图解或证据承担叙事，不自动添加人物、问候或署名。

## 默认方案

以清晰的 2D 图解为基础，用 React、SVG 和 HTML 绘制，Remotion 管理时间线与 Studio 预览。按内容选择浅色、深色、渐变、纹理或真实素材背景。默认使用 `process` 节奏，让讲解对象在解释段发生可见变化，证据与对照落稳后留出阅读时间。克制讲解可用 `quiet`，开头、章节和关键结论可局部用 `impact`。按内容自行选择表现方式；新制作在铺开全片画面前先做风格帧，由用户选定方向（见第 3 步）。

先确定观众要看懂的动作、关系或证据，再从 [video-shotcraft 镜头库](references/ui-motion-shot-library.md) 选取适用的动作阶段、缓动或空间接续。读对应镜头卡和准确源码，按本期素材、配音和画幅组合或改编。构图、配色、节奏与视觉强度根据本期内容决定。库内没有合适镜头时自主设计并记录理由。镜头库以当前版本为准。用户指定的风格、字体和节奏优先。

画面切换默认保持柔和接续：同一主体用连续位移、缩放或形变；主持人与证据、独立场景之间优先短叠化或有目的的空间交接。主持人状态改变不等于必须硬切。用户指定直接切，或确需明确断点时再使用硬切，并记录用途。按 [切换规则](references/scene-organization.md#画面切换默认规则) 规划，在边界连续帧中验收。


新制作使用思源黑体 SC，标题、主体标签和字幕使用真实 Bold 700 字重，按 [字体接入](references/typography-and-fonts.md) 检查覆盖。全片按 [配色规则](references/color-presets.md) 选择一套基础预设，保持对象与语义身份。两组对象贯穿多个图表时，可用青橙对照（`teal-orange`）。新制作与重做画面禁用深蓝配色与灰绿/深橄榄绿暗底，包括深蓝文字、轮廓和底板，以及整体偏暗、带蓝色或灰绿/橄榄绿调的底板、渐变和装饰光斑；深色舞台统一使用纯中性炭黑或偏暖深棕黑（如 `#161616`、`#1A1A1A`、`#201D1B`、`#24201C`）。背景可随叙事变化，按 [背景构建与前景适配](references/background-system.md) 处理明暗、复杂素材和动态可读性。各预设共用轮廓、字重和字号规范。维护已有项目时只调整本次涉及的范围。

## 规则层级

本技能及其参考文件的规则分两层：

- **硬约束**（每期都要满足）：事实与来源、素材授权、逐帧确定性（第 4 步）、实测配音与时间、字体覆盖、配色禁用项、Kinetograph 导出与验收步骤、响度指标。
- **默认做法**（设计起点）：镜头选择、构图与版式、景别、转场方式、动效强度、互动与打断手段、音效密度、主持人出镜安排。参考文件里写作“默认”“通常”“可用”“优先”的设计类条目都属于这一层。本期内容有更合适的表现方式时直接采用，在 `choreography-plan.json` 的 `direction` 或 `shotSelection` 写一句理由。

几个技能对节奏和频率给出不同建议时，以 [叙事节奏与主持人镜头](references/editorial-rhythm.md) 的内容判断为准。

## 制作流程

### 1. 确定输入与信息分工

从现有材料和项目记录取得脚本、来源、配音、字幕、音效、画幅、帧率、品牌和输出要求，补齐影响交付的缺项。素材须具备许可、公共领域或明确的再分发依据，并保留来源。用户给出参考视频、参考画面或想要的感觉时，记录下来作为风格帧的依据；需要拆解参考时按 [参考分析](references/reference-reconstruction.md) 执行。

输入属于新闻播报、单条新闻报道或新闻解读时，先按 [新闻真实材料检测](references/news-material-review.md) 检查稿件和已有素材。在分镜前向用户指出值得补充真实材料的具体句子、所需材料和展示用途，并记录已覆盖与待补项。已有配音或成片时按当前时间线检查；纯机制讲解、教程和局部动效修订不强制触发。

新闻正文开场按该参考完成对象与事件识别。正文首句开始后的 3 秒内，让观众看清具体主体及其发生的变化。人物、真实物品、产品界面或文书按内容选择。

写稿或重做画面时，按 [口播与画面信息分工](references/information-design.md) 分配信息。新写或改写口播前，先读 [叙事节奏与主持人镜头](references/editorial-rhythm.md)，确定各段由主持人、证据、图解或无旁白观察承担。使用 [视频口播稿写作](references/voiceover-writing.md) 同时产出口播正文和稿外节奏表，传入已有画面与可用素材。默认不设口播字数与时长限制，不因篇幅偏长而主动删减；仅在用户明确指定目标时长时再按需压缩。配音输入只含口播正文。已确认的定稿或音频直接采用；任务包含改稿时才调整原文。

### 2. 确定配音和时间

合成前确认口播正文与稿外节奏表。按[豆包配音](references/doubao-tts.md)固定使用 `doubao-seed-tts-2-0` 系统音色和原有 `scripts/synthesize_doubao.py`。凭证或音色缺失时只停止合成，展示配置位置，不改用其他服务。按完整语义提交 `--segments-json`，默认每段至多 300 字符，按需使用 `pause_after_ms`。


用户提供成品音频时，原样测量并跳过合成。新制作先实测各配音段，再按计划加入无旁白观察区间，测量最终音轨后确定片长。听检语音时间点，再安排画面和字幕。规划可用暂定时间，正式制作使用实测时间，句级时间不能称为词级时间。

节奏表需要独立语气、展示窗口、语义停顿或局部重做时，主动按完整句意分段合成。无需等用户要求分段或连读出错后再处理。具体按 [分段配音与停顿](references/segmented-narration.md) 保存独立音频、落实停顿，并同步字幕、画面和音效。短而连贯的口播可一次合成。

文案、发音、声音、语速、母带或有语义作用的停顿改变时，重做配音与时间校准。视觉修改复用原音频。只保留确认的配音，静音无关素材声音，不增加背景音乐或额外旁白。

按 [音效设计与接入](references/sound-effects.md) **默认主动规划并选配音效与动态混音（无需用户提醒）**：常规 UI 动作复用内置 6 音，反转、暴击、警报、弹窗互动等情绪节点主动通过内置检索脚本寻找 CC0 音效，核验来源后下载并转为 48 kHz 16-bit WAV 缓存本地；有 BGM 时用 FFmpeg 做人声自动避让（sidechain ducking）与反转前音乐骤停抽空。仅在用户明确要求无音效时关闭。特殊声音生成一次并缓存，逐帧渲染只读取本地文件。

### 3. 设计画面和动作


新制作或整片重做时，先做风格帧。选本期最能代表内容的 1–2 个段落，设计 2–3 个方向明显不同的关键帧，让构图、背景、图形语言、证据展示方式和文字层级各有区别。用 `kinetograph strip` 或 `remotion still` 渲染成静帧，每张附一句设计意图，发给用户选择。选定的方向写入 `choreography-plan.json` 的 `styleDirection`，全片按这个方向铺开。用户要求直接出片时，自选一个方向并在交付时说明理由。局部维护沿用项目已有风格。

先按节奏表决定观众此刻看主持人、看证据还是看过程。按 [场景构思与节奏](references/scene-direction.md#先确定观众看见什么) 给重点解释段安排起始状态、主体动作、结果和下一镜的承接点。连续语句可共用一个场景，让同一对象随口播推进。随后为需要图解的段落选择镜头，记录 `shotSelection` 的口播锚点、卡名、样式、源码、选择理由和适配项。已有方案可直接细化，局部维护只处理涉及的段落。

| 当前任务 | 参考与产物 |
| --- | --- |
| 构思可见变化、揭示顺序、景别和整段节奏 | [场景构思与节奏](references/scene-direction.md)，简记 `direction` 或复用等价记录 |
| 选择对象的传递、合并、拆解或反馈 | [对象动作设计](references/object-motion.md) |
| 细化造型、构图、文字和证据展示 | [视觉设计](references/code-motion-design.md)，背景选择与明暗变化另读 [背景构建与前景适配](references/background-system.md) |
| **极简排版、动效缓动与口播同步截图框选** | [排版、框选与交付验收](references/layout-and-acceptance.md)（复用 [motion.tsx](assets/layout/motion.tsx) 与 [EvidenceFocus.tsx](assets/layout/EvidenceFocus.tsx)；正文默认无标题、单焦点、文字贴对象、主体超 3 s 无变化补动作或拆镜） |
| 安排事件、语音锚点和控制器 | [动作编排](references/motion-production-patterns.md)，记录 `events` |
| 设计同一过程的共享空间与跨段主体 | [场景组织](references/scene-organization.md)，记录 `continuousSpans` |
| 接入节奏参数、场景转场和截图组件 | [process 制作与接入](references/process-production.md)，记录 `runtimeBindings` |

计划统一保存在 `src/data/choreography-plan.json`，保留原字段。写稿阶段用 `editorialBeats` 保存叙事任务、口播锚点、展示与停顿、主持人状态；正式制作补齐最终音轨上的帧区间。只在画面出现的信息使用 `informationDesign`，音效事件另存 `src/data/audio-events.json`。已有来源、时间点与构思说明直接引用。

### 4. 实现动画

所有可见状态由帧、帧率、参数和固定随机种子决定。使用 `useCurrentFrame()`、`interpolate()`、`spring()` 和明确的帧区间。禁用实时 CSS 过渡、关键帧、`requestAnimationFrame`、墙钟定时器和逐帧累积状态。

项目编排显式声明 `motionProfile`，默认值为 `process`，显式帧配置优先。复用选中的动作阶段和已调缓动，按配音锚点和当前构图适配；上游组件没有声明的参数由项目控制器处理。按接入文档消费参数，保留可调项并校验输入。将选中的源码及依赖复制到项目，导出前将图片、字体和音效解析到本地。保持共享依赖及无关项目不变。

连续过程使用稳定的世界和主体控制器，按 [连续运动](references/continuous-motion.md) 计算轨迹。世界、镜头、字幕和次级动作共用显示时间。最后一个结论完成后，通常在实测音频内停留 0.5 秒～1 秒，所有时变状态冻结在同一显示帧。

使用不熟悉的 Remotion API 前，查看已安装版本的文档。Three.js、Shader 和 GSAP 仅用于维护已有实现或用户明确要求的制作。

### 5. 检查和交付

在本机导出 MP4 时，预览、分段和正式成片都优先使用 NVIDIA NVENC。按 [硬件编码与核验](references/kinetograph-export.md#硬件编码与核验) 选择技能启动器，核对实际视频编码器。保留用户明确指定的编码方式。若硬编不可用，记录原因和实际使用的编码器。

实现前和交付前阅读 [制作检查](references/production-and-qc.md) 与 [排版、框选与交付验收](references/layout-and-acceptance.md)。新制作或重做画面时，优先试渲本期最依赖动态讲清的片段，再按任务检查连续接续与全片。技术检查和视觉判断分别记录，未执行的检查如实标注。

从视频项目目录运行 `node "<技能目录>/scripts/kinetograph.mjs" doctor`，用户已指定浏览器时直接走 Remotion。未指定后端且环境可用，或用户指定原生时，按 [Kinetograph 导出](references/kinetograph-export.md) 与 [排版、框选与交付验收](references/layout-and-acceptance.md#kinetograph-导出前检查) 逐项过检后再全量导出：`tsc --noEmit` → `kinetograph doctor` → `kinetograph lint --offline`（Windows 离线字体用 `public/fonts/` + 相对路径 `@font-face`）→ `kinetograph strip --strict` 接触表查构图与 360 px 静帧复查 → 15–30 帧短片试渲 → 全量导出 → `ffprobe` + `ffmpeg -v error` 完整解码（含暗场帧无偏绿核查）+ [find-static-spans.mjs](scripts/find-static-spans.mjs) 扫描 3 秒以上长静止段。同一套 Remotion 源码用于预览和导出，原生不可用且用户未限定后端时，说明原因并用 Remotion 导出。明确要求免浏览器时，如遇未解决的兼容问题，说明具体失败位置和影响。

默认提供含完整时间线、配音、所选字幕、音效和场景逻辑的低清版本，使用版本化文件名。除非用户明确跳过，交付预览后等待用户批准，再渲染正式画质。

交付视频、纯配音源文件、使用的字幕、联系表、检查证据和简短的可复用组件清单。项目保留可编辑时间线、源素材、分段 WAV 和实测时间清单。启用音效时另交独立音效轨；项目 ZIP 仅在用户要求时打包。

## 按需扩展

| 情况 | 参考与约束 |
| --- | --- |
| 维护或明确要求 Three.js／Shader | [三维实现](references/remotion-three-shader.md) |
| 维护或明确要求 GSAP | [GSAP 接入](references/gsap-in-remotion.md) |
| 分析参考视频的表现方式 | [参考分析](references/reference-reconstruction.md) |
| 写稿时规划停顿、证据展示和主持人出镜 | [叙事节奏与主持人镜头](references/editorial-rhythm.md) |
| 根据口播选镜头与接入源码 | [video-shotcraft 镜头库](references/ui-motion-shot-library.md) |
| 升级镜头库或共享世界机制 | [镜头库维护](references/shot-library-maintenance.md) |
