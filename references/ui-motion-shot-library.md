# video-shotcraft 镜头库

新制作根据口播内容，从 `assets/video-shotcraft/` 选择镜头。当前快照含 124 张镜头卡、150 种样式；版本与文件校验值见 `SOURCE.json`。原 59 项镜头库仅供维护旧项目。

## 根据口播选择

先从口播提取主体、可见变化和观众需要理解的关系。确定画面任务后，再查 `gallery/api/library.json` 的 `use`、`intention`、`summary` 和 `styles`。需要搜索时运行：

```powershell
python <技能目录>/scripts/shotcraft_catalog.py --query "筛选 搜索"
python <技能目录>/scripts/shotcraft_catalog.py --card type-and-filter
```

搜索按关键词召回候选，最终选择依据口播语义、已有素材、阅读任务和相邻镜头。不能按关键词机械套卡，也不能按目录顺序拼接。

| 口播需要表达的变化 | 可研究的镜头卡 |
| --- | --- |
| 输入条件后筛选出结果 | `type-and-filter` |
| 多个来源进入共同结果 | `bezier-source-converge-merge` |
| 改一个参数，布局同步变化 | `autolayout-gap-dial` |
| 比较处理前后的实际差异 | `before-after-slider-scrub` |
| 拆开说明组成，再还原整体 | `space-camera-moves` 的 `exploded-view` |
| 文字标题进入，但主体需要保持安静 | `blur-slide` |
| 沿已有线条接到下一段 | `line-carry-transition` |

这些是候选，不是固定搭配。口播没有对应变化时不使用。普通叙述可保持适合阅读的构图；没有合适镜头时自行设计并简记原因，不恢复旧库。

## 读取准确实现

1. 从 `gallery/api/library.json` 确认卡名与 `style-key`。
2. 完整阅读该条目的 `source` 指向的镜头卡，尤其是意图、阶段、参数和已知坑。
3. 从 `bindings.json` 定位准确 TSX，再与卡片的“参考实现”核对。不能只凭名称重新写一个近似模板。
4. 复制选中的 TSX 和实际引用的依赖到项目。`demos/_fixtures/` 是共享造型、缓动和相机工具；涉及 `assets/lib/` 时一并复制。保留相对目录或修正 import。
5. 使用 `staticFile('textures/live/...')` 的实现，需要把 `demos/_textures/` 的对应图片复制到项目 `public/textures/live/`。import 的布局 JSON 按源码路径保留。

`ClipCardLooping` 是额外的视频容器回归示例，不属于 150 种样式，使用时另需自己的 MP4。上游 `_legacy` 已下架镜头没有导入。样片视频没有下载；可在 [上游画廊](https://vincentwei1021.github.io/video-shotcraft/) 观看，链接不作为渲染资源。

## 适配当前讲解

按本期主体的变化挑选合适的动作段，可取一张卡的一部分，也可把适合的阶段组合起来。复用运动阶段、速度变化、遮罩时机和空间关系，根据本期内容重定构图、配色、镜头顺序和力度。将示例标志、文案、数据和页面换成本期素材。新闻证据使用可核实的原始记录。

字体、配色、画幅、字幕和声音沿用本技能与用户要求。全片使用选定的基础配色，背景及前景明暗按 [背景系统](background-system.md) 适配。移植示例时，把深蓝色、带蓝色的暗色渐变以及灰绿/深橄榄绿暗底（如 `LOOKS.lime` 暗底）换成本期主题的纯中性炭黑或偏暖深棕黑（如 `#161616`、`#1A1A1A`、`#201D1B`、`#24201C`），包括光晕、阴影和过场遮罩；避免在暗底直接叠无模糊硬边圆或绿色半透明光斑。默认字体为思源黑体 SC，不导入上游宣传片流程、Ink Press 模板、BGM 或审批节点。原生导出前检查局部 fontFamily。例如 type-and-filter 的输入文字默认使用系统字体，复制后改为项目已注册的 AriaSans 与实际字重，将检索词加入子集再跑严格检查。中文换字后重新检查宽度和锚点，不能依赖 macOS 字体实测值。

上游通常按 30 fps、1920×1080 编写。改帧率时按真实秒数转换所有关键帧、错峰和停顿，按目标画幅重排。先保留卡片已调的动作阶段，再围绕实测口播安排观察时间；不要将整段口播时长均匀拉伸到每个动作。

项目计划声明 `motionProfile: "process"`。上游组件普遍没有该 prop，由适配层映射事件和局部时间；不要向原组件硬塞参数，也不要用通用入场参数覆盖其主动作。自定义控制器和证据层可取用 `assets/motion-support/src/`，这里仅保留时间与完整阅读工具，没有旧镜头模板。

镜头使用 CSS 透视不等于引入 Three.js。需要 `@remotion/motion-blur` 的实现先核对与已安装 Remotion 的版本一致；真正使用 Three.js 的可选 helper 仍按三维接入规则处理。不得复制上游 package.json 覆盖共享依赖，也不自动安装包。

## 记录选择和接续

在现有 `src/data/choreography-plan.json` 中增加或复用：

```json
{
  "shotSelection": [{
    "cueId": "filter-result",
    "card": "type-and-filter",
    "style": "type-and-filter",
    "source": "demos/interaction/type-and-filter/TypeAndFilter.tsx",
    "reason": "口播解释输入条件如何缩小结果范围",
    "adaptations": ["替换为本次搜索对象", "对齐实测口播", "接到结果详情"]
  }]
}
```

保持已有 `direction`、`events`、`continuousSpans` 和 `runtimeBindings`。同一对象继续时保留身份、位置与控制器；独立场景按切换规则交接，不能让每支 demo 自带的片头片尾截断过程。

## 证据阅读和验证

默认一次完整展示一张证据，使用 `object-fit: contain`。明确需要来源对比时才并列多图并记录理由。阅读窗口内保持完整、固定，截图和强调层使用同一容器。

新闻文书、数值和截图原文沿用 [证据展示](code-motion-design.md#展示证据图片)，不照搬参考里的裁切、慢推或漂移。功能演示需要局部操作特写时，可以使用相应卡片，但要保留真实上下文，并安排完整结果展示。

结构检查运行 `python <技能目录>/scripts/shotcraft_catalog.py --check`。首次使用或改造镜头时，用实际素材渲染动作中间态、结果与前后边界，按 [制作检查](production-and-qc.md) 验证。上游样片或源码通过编译不代表本次讲解已验收。
