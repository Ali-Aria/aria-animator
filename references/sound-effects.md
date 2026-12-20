# 音效设计与接入

默认开启：**无需用户主动提及**，AI 在写稿（节奏表）和制作视频时均须按可见事件、情绪转折与互动节点**主动选配或检索合适音效，并配合动态混音**。仅当用户明确要求无音效时关闭本流程。

## 选择声音

音效同时服务两类事件——**常规界面/图解动作**与**情绪/叙事起伏点**，始终保持配音清楚可听。

| 场景类别 | 可见 / 叙事事件 | 推荐音效类型 | 来源策略 | 建议起点增益 |
| --- | --- | --- | --- | --- |
| 常规交互 | 点击、切换、选中、框选锁定 | 短促点击声（`soft-click` / Kenney UI） | 优先内置 6 音 | `-16 ~ -18 dB` |
| 常规动作 | 卡片滑入、镜头推进、数据传输 | 轻微扫动/泡泡声（`air-whoosh` / `soft-pop` / `digital-transfer`） | 优先内置 6 音 | `-17 ~ -19 dB` |
| 常规确认 | 测试通过、结果落位、节点落稳 | 简短提示音（`glass-confirm` / `low-impact`） | 优先内置 6 音 | `-16 ~ -18 dB` |
| **反转 / 打脸** | 预期违背、泼冷水、突然转折 | 急刹/唱盘刮擦（`record scratch` / `tape stop`）+ 可选 BGM 骤停 0.5–2.5s | **用 `sfx_search.py` 检索并核验** | `-12 ~ -14 dB` |
| **暴击 / 重磅揭晓** | 全屏大字、核心数字、反常识钩子 | 低频重击/上升扫频（`cinematic impact` / `boom` / `riser`） | **用 `sfx_search.py` 检索并核验** | `-12 ~ -14 dB` |
| **痛点 / 警报 / 翻车** | 报错刷屏、耗时卡死、额度暴跌 | 警告/错误提示音（`warning alert` / `error buzz`） | **用 `sfx_search.py` 检索并核验** | `-14 ~ -16 dB` |
| **互动 / 彩蛋发现** | 观众弹窗发问、吐槽气泡、菜单彩蛋 | 清脆弹窗叮咚（`message pop` / `bubble alert` / `ding`） | **用 `sfx_search.py` 检索并核验** | `-14 ~ -16 dB` |

同类事件复用声音，密集输入可合并。固定截图阅读和无变化的等待保持干净。
结果提示须与实际结果或情绪转折帧同步。音效不能替代真实界面反馈，也不能据此声称真实产品会发出同样的声音。

## 准备素材

按“内置优先 + 外部按需补齐”两步备料：

1. **常规 UI / 过渡音**：先从 [内置音效目录](../assets/sound-effects/catalog.json) 复用已有 6 种声音，用 [prepare_sfx.py](../scripts/prepare_sfx.py) 复制到项目 `public/audio/sfx/`：

```powershell
python "<技能目录>/scripts/prepare_sfx.py" --output "public/audio/sfx" --ids soft-click air-whoosh glass-confirm
```

2. **情绪与互动音效**。优先搜索已授权的本地素材或 Openverse、Wikimedia Commons 音频。使用内置命令检索 CC0 候选，逐项核实作品页、作者、许可与用途后，用选中的原始链接下载，记录来源。不可用时复用内置素材，不调用收费服务。

```text
python "<技能目录>/scripts/sfx_search.py" "record scratch"
```

下载后必须用 `ffprobe` / `ffmpeg` 检查实际时长、首尾静音和主峰位置，并**统一转码为项目混音器要求的 48 kHz 16-bit 立体声 WAV** 缓存到 `public/audio/sfx/`（并在 `audio-events.json` 记录 `source` 和 `license`）：

```powershell
ffmpeg -n -v error -i "<下载文件>" -ar 48000 -ac 2 -c:a pcm_s16le "public/audio/sfx/<清晰命名>.wav"
```

若外部素材带有较长前导静音，先裁掉多余静音再算 `anchorOffsetFrames`；若尾音过长（例如 7 秒电影重击），按画面节奏加淡出裁短至 1.2–2.2 秒。网络不可用时说明原因，改用内置素材变体或纯 Python 合成兜底。

## 生成和缓存

优先调整已有素材的时间、增益、音高或裁切。特殊声音在制作阶段用代码生成一次，试听后缓存。
项目保留生成器、算法版本、随机种子和合成参数，并与输入素材校验值组成缓存标识。
参数不变时复用文件；新增变体使用新标识和文件名。只改触发帧或播放音量时，无需重新生成。
React 组件和逐帧渲染只读取本地文件。跨项目复用时复制声音和来源记录，保留安装目录的素材库。

## 记录事件

音效沿用视频的帧率和全局时间线，引用 `choreography-plan.json` 中的动作事件。
按实际动作或反馈帧同步声音，不能统一复制字幕起点。

在 `src/data/audio-events.json` 中记录事件。以下文件名和数值须替换为实际结果。

```json
{
  "enabled": true,
  "fps": 30,
  "events": [
    {
      "id": "confirm-click",
      "visualEventId": "confirm-button-click",
      "src": "audio/sfx/01-soft-click.wav",
      "startFrame": 720,
      "anchorFrame": 722,
      "anchorOffsetFrames": 2,
      "durationInFrames": 14,
      "gainDb": -6,
      "source": "内置素材库：soft-click，校验值见 catalog.json",
      "license": "CC0-1.0"
    }
  ]
}
```

`anchorFrame` 是动作重点的全局帧，`anchorOffsetFrames` 是声音锚点在素材内的偏移。
用 `startFrame = anchorFrame - anchorOffsetFrames` 计算非负整数起点。
内置素材有 0.08 秒前导静音，按当前帧率换算偏移。必要时裁切项目副本，保留自然尾音。
扫动声按可见移动区间安排，主峰对应动作重点。

`durationInFrames` 按素材实测时长和所需尾音确定，且不超过视频结束帧。
`gainDb` 表示相对素材原音量的分贝增益，示例数值只作为试听起点。
改变帧率时，按真实秒数重新计算事件帧，核对声音锚点。

## 接入 Remotion

使用项目已安装的 Remotion 音频组件，在全局时间线根部挂载音效层。
每个事件用 `Sequence` 设置起点和时长，音频路径用 `staticFile(event.src)`，播放音量为 `10 ** (event.gainDb / 20)`。
放入局部时间线时，只转换一次起点。需要淡出或音量包络时，按音频局部帧计算。

接入前校验文件存在、事件标识唯一、帧为整数、时长为正数和增益为有限数值。
预览、跳帧和导出使用同一份事件数据，禁用墙钟定时器和浏览器即时播放调用。

## 混音和交付

修改音效复用成品配音和实测时间。混音按以下指标核验。
- 声音重叠时合理控增益并切分频段，保持配音（`-16 LUFS`）绝对清晰；**SFX 独立总轨峰值控制在 `<= -12.5 dBFS`**，确保点睛起伏不炸耳、不抢人声。
- 项目包含 BGM 时，避免整片单一固定音量直铺：用 FFmpeg `sidechaincompress` 让 BGM 随配音自动避让，避让后 BGM 压在 **`-34.5 ~ -36.0 LUFS` 且峰值 `<= -14 dBFS`**（人声停顿/无旁白观察时轻微浮起、绝不盖话），并在大反转或抛问前主动安排 **0.5–2.5 秒 BGM 骤停抽空（Music Drop）**，放大起伏感。
- 最终母带响度参考 `-16 LUFS`、真峰值 `<= -1 dBTP`（`ebur128=peak=true` 复核）。

预览包含启用的音效，正式版沿用确认的事件和素材。按 [制作检查](production-and-qc.md) 检查最终混音并保存证据。

交付独立音效轨，与视频使用同一时间起点和片长，空白区间保留静音，片尾自然结束。
项目保留素材、事件清单和来源记录；最终配音源文件保持纯配音。

## 导出独立音效轨

从项目根目录执行，替换总帧数和文件名。检查事件表的 fps、起点、时长、来源及许可。脚本按采样点放置声音并限制总轨峰值，不覆盖已有文件。以本地 WAV 作为时间线唯一音效层时关闭逐事件播放，避免重复叠音。修改事件后重建。

```sh
python "<技能目录>/scripts/mix_sfx.py" --frames 1800 --output public/audio/sfx-v01.wav
ffmpeg -i public/audio/sfx-v01.wav -af volumedetect -f null -
ffmpeg -i renders/final-v01.mp4 -af ebur128=peak=true -f null -
```

仅在用户指定 BGM 时，先用配音触发音乐避让，调节增益和压缩参数并复测前述指标。以下命令输出单独的音乐层，保留原配音。

```sh
ffmpeg -n -i music.wav -i voice.wav -filter_complex "[0:a]volume=-18dB[bed];[bed][1:a]sidechaincompress=threshold=0.025:ratio=6:attack=12:release=350[ducked]" -map "[ducked]" -ar 48000 music-ducked.wav
```
