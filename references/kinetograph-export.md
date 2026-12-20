# Kinetograph 免浏览器导出

通过原生渲染器导出 Remotion 项目的同一时间线。保留 `remotion` 导入、`registerRoot` 入口和 Studio。项目已有 `render:native` 时优先复用。技能启动器在 `<技能目录>/scripts/kinetograph.mjs`，通过当前 Node 启动固定版本 `0.3.0`。

## 运行环境

推荐 Windows x64 和 Node 22.18+。优先读取 KINETOGRAPH_ROOT 指向的安装目录，未指定时查项目 node_modules 和 `%LOCALAPPDATA%\CodexVideoTools\kinetograph\0.3.0` 的独立安装。`doctor` 无入口参数时检查原生模块并报告 GPU 或 CPU 后端。运行时缺失且本次任务授权安装时，从独立目录安装，工作区的 Remotion 依赖按 [共享依赖规则](shared-dependencies.md) 管理。

```powershell
$nativeTool = Join-Path $env:LOCALAPPDATA 'CodexVideoTools/kinetograph/0.3.0'
New-Item -ItemType Directory -Path $nativeTool -Force | Out-Null
npm.cmd install --prefix $nativeTool --save-exact --ignore-scripts kinetograph@0.3.0
```

## 硬件编码与核验

Windows 工作区的两个入口共享 `<技能目录>/scripts/video-encoder.mjs`。先检查项目脚本，选用对应入口。示例从视频项目目录运行，技能目录替换成实际路径并加引号。

- Kinetograph 用 `node <技能目录>/scripts/kinetograph.mjs render src/index.ts --comp Main --strict --offline -o out/main.mp4`。已有脚本调用此启动器时沿用项目脚本，保留分段、合成参数、混音和交接步骤。
- 浏览器版 Remotion 用 `node <技能目录>/scripts/remotion-render.mjs src/index.ts Main out/main.mp4 --codec=h264 --log=verbose`。旧脚本直接执行 `remotion render` 时，在本次制作中通过这个入口传入相同的项目参数。工作区外使用启动器绝对路径，从项目目录运行。
- H.264 MP4 默认请求 `h264_nvenc`，H.265 对应 `hevc_nvenc`。1080p 正片默认目标码率 16M，半尺寸预览 5M。其他分辨率或帧率按项目需要传 `--video-bitrate`。只传一种质量参数。旧项目常用的 CRF 留给软件编码回退，硬编使用目标码率。需要原软件编码参数时，单次调用前设置环境变量 `VIDEO_NVENC=off`，调用后恢复原值。明确指定编码器或硬件加速模式时尊重指定参数。
- 在短片和成片日志里核对 Kinetograph 的 `h264 by h264_nvenc` 或 Remotion 实际编码命令的 `-c:v,h264_nvenc`。`Skia GPU` 只表示画面绘制后端。混流的 `-c:v copy` 保留原编码。单看 ffprobe 的 `h264` 无法判断编码设备。已识别的 NVENC 初始化失败会记录原因，按原参数重试一次。素材、构图或脚本错误应直接排查。
- 分段重渲时核对所有分段的编码器、分辨率、帧率和像素格式。避免把旧 libx264 缓存与新 NVENC 分段直接拼接。音频替换优先 `-c:v copy`，避免再次编码画面。

## 接入和试渲

在项目目录运行。以下示例需替换入口、合成 ID 和源帧区间。

```powershell
node <技能目录>/scripts/kinetograph.mjs doctor
node <技能目录>/scripts/kinetograph.mjs compositions src/index.ts
node <技能目录>/scripts/kinetograph.mjs doctor src/index.ts --comp Main --range '620..=799' --offline
node <技能目录>/scripts/kinetograph.mjs render src/index.ts --comp Main --range '620..=799' --draft --strict --offline -o qc/native-smoke-v1.mp4
```

- 让注册根组件同步返回 `Composition`。如果组合列表为空，检查字体加载等异步组件是否包在 `Composition` 外面。将字体加载移到注册的画面组件内，保留 `FontFace`、`delayRender` 和字体就绪后显示画面的逻辑。
- 素材通过 `staticFile()` 从项目的 `public/` 读取。中文字体需要显式加载项目内文件。截图、字幕、SVG、透明阴影、转场、人物透明素材与音频在实际项目上抽查，尤其要检查画面上的缺字和合成时钟。
- `--strict` 在遇到已知不支持的内容时中止。用 `doctor` 定位具体帧和属性，优先修复本期实际出现的差异。`--offline` 让试渲和交付都使用本地素材。
- `--range` 使用从零开始的源帧号，`620..=799` 包含末帧。`--draft` 使用半尺寸。核对片段画面和音轨确实对应所选源帧，尤其在改变缩放和并发时。

## 正式使用

在代表性切换、字体与字幕、配音音效和高风险组件核对通过后，按 [制作检查](production-and-qc.md) 导出请求的范围。全片兼容检查省略 `--range`，完整低清预览同样省略 `--range`，保留 `--draft`。正式画质去掉 `--draft`，保留 `--strict --offline` 并指定版本化输出路径。检查报告记录实际后端、源帧区间、输出规格和对照结果。

已接入的项目可用 `npm run render:native -- -o out/<本期文件名>.mp4`，预览时加 `--draft`。原生渲染在预检或画面对照中遇到阻塞时，先核对具体差异。用户指定免浏览器时报告未解决项，其他情况下可按交付要求使用 Remotion 导出并说明后端。

[Kinetograph 兼容说明](https://kinetograph.dev/docs/compat/) · [Remotion 包支持范围](https://kinetograph.dev/docs/reference/remotion-coverage/)
