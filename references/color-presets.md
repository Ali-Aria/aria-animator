# Remotion active color presets

Status: `ACTIVE`

This is the active color specification for the Remotion code-motion-explainer skill. It adapts
the Lieflat Charts presets from the canonical [`color-presets.js`](https://github.com/larashero3-dotcom/lieflat-charts/blob/main/color-presets.js)
source, alongside the reference-derived Paper and Teal–Orange palettes. The preset names, hex values, opacity values, ramps, category arrays, and dark variants
below are intentional. Use the active presets for authored object, data, and semantic roles. Porcelain is documented for existing projects. Background
derivation and scene-specific foreground adaptation follow [Background system](background-system.md).

The legacy Morandi snapshot is stored separately in `references/morandi-legacy.md`. It is archived
and must not be loaded or selected for new work.

## Theme contract

For new or redesigned visuals, exclude dark blue from authored fills, text, outlines, lighting,
and backgrounds, and exclude gray-green or dark olive-green from dark stages, dark cards,
gradients, and decorative overlays (including darks where `G > R` or `G > B`, or green/emerald
translucent glows and hard-edged circles composited onto dark backgrounds). Exclude dark gradients
with a blue or gray-green tint, including gradients formed by compositing overlays. For dark
stages, use deeper pure neutral charcoal (`R = G = B`, e.g., `#161616`, `#1A1A1A`) or clearly warm
charcoal-brown (`R > G > B` with enough red-green separation, e.g., `#201D1B`, `#24201C`, avoiding
`R - G <= 1` near-neutral darks that shift slightly greenish under 8-bit `yuv420p` encoding).
Medium and light blue (and category greens) may still serve as category or data colors.
The source-evidence exceptions below apply.

Choose one base preset for the complete video or one group of sibling compositions. The preset
preserves authored object, category, and semantic identities; each scene may use a different
background treatment within that theme. Use the preset's tinted paper (`BG`) as a fallback when
there is no stronger content reason. Pure white is also a neutral option. Dark stages,
preset-derived gradients, textures, grids, layered space, and source photos or video follow
[Background system](background-system.md). Explicit production-specific palette or background
requests take priority.

Keep the existing scalar theme fields so current Remotion components remain compatible, and add
the palette metadata and arrays when needed. The mapping below is the default for light surfaces;
resolve scene-local foreground roles for other reading surfaces. `canvas` always holds a solid
base color, using `BG` for light scenes or `dark.surface` for dark scenes. Render gradients,
textures, and media as separate layers rather than storing them in `canvas`.

```ts
type PaletteName = 'porcelain' | 'palm' | 'wire' | 'paper' | 'teal-orange';
type PaletteLogic = 'ordinal' | 'categorical' | 'mono+accent';

type Theme = {
  paletteName: PaletteName;
  paletteLogic: PaletteLogic;
  canvas: string;
  surface: string;
  surfaceElevated: string;
  ink: string;
  mutedInk: string;
  line: string;
  primary: string;
  secondary: string;
  accent: string;
  warm: string;
  success: string;
  warning: string;
  danger: string;
  series: string[];
  ramp: string[];
  categories: string[];
  heat: string[];
  dark?: {
    surface: string;
    series: string[];
    highlight: string;
    line: string;
    ink?: string;
    mutedInk?: string;
  };
};
```

Map the light-surface roles to the existing Remotion theme fields as follows:

```text
canvas          = BG
surface         = rgba(TXT, .06)
surfaceElevated = HALO
ink             = TXT
mutedInk        = MUT
line            = GRID
primary         = DATA
secondary       = DATA2
accent          = HERO
warm            = FAINTDATA
success         = DATA
warning         = DATA2
danger          = HERO
series          = SER
ramp            = RAMP
categories      = CAT6, CAT4, CAT3 or CAT2 (use the selected preset's category array)
heat            = HEAT
```

`success`, `warning`, and `danger` stay inside the selected palette. They are never the only
semantic clue: pair them with a label, icon, geometry, direction, or visible state change. The
`surface` value in this light mapping is the selected `TXT` color at 6% opacity;
`surfaceElevated` uses the preset's `HALO` value. Keep `white: #FFFFFF` as a neutral compatibility
token when an existing component requires it.

For dark cards and complete dark scenes, resolve these roles from the same preset:

```text
dark.surface   = CARDBG
dark.series    = DKSER when provided, otherwise DK8
dark.highlight = HERODK
dark.line      = RULE
dark.ink       = HL
dark.mutedInk  = LABEL
```

The optional text fields preserve compatibility with existing themes. If absent, resolve `HL`
and `LABEL` in the scene adapter. Pass the resolved roles to text, outlines, and reading surfaces;
changing only `canvas` does not adapt an existing component. `DK8` is a tonal sequence, not a
categorical identity mapping. Only use a dark category counterpart when explicitly defined,
such as `DKSER` in Paper and Teal–Orange; otherwise preserve category fills and protect their boundaries locally.

`secondary` is a data-role token, not a secondary-text token. If its contrast against the current
background is below the text threshold, use `mutedInk` or `ink` for words and labels; keep
`secondary`, `warm`, `FAINTDATA`, and light ramp values on shapes, fills, strokes, or other
non-text evidence.

## Shared color behavior

- One video or sibling delivery uses one active base preset from `palm`, `wire`, `paper`, and `teal-orange`.
  Light, dark, gradient, textured, and media backgrounds may coexist within that theme.
  Every authored preset must define the same role structure shown in its section and pass the QC
  contrast checks below; one-off brand palettes are supplied per production, not added here.
  Intrinsic source/UI/reference colors remain evidence exceptions and do not change the selected
  authored preset.
- Colors must connect to a real semantic dimension. Position, length, area, labels, and motion
  must still carry meaning when color is removed.
- For `mono+accent` and `ordinal` presets, `HERO` marks one focal element per beat or chart.
  Categorical palettes use stable category colors; direct attention with framing, motion,
  outlines, and de-emphasis of other objects rather than recoloring a category.
- The color version of a hairline uses `strokeScale: 1.8` and `opacityFloor: .85`; `dot heat` is
  the only opacity exception because its density is the data. All presets must also meet the
  final-size stroke and opacity requirements in [Shared visual weight](#shared-visual-weight);
  use the higher opacity floor where both apply. Multiplying a hairline alone does not satisfy them.
- Resolve label colors for the local reading surface: `TXT`/`MUT` on light regions and
  `HL`/`LABEL` on dark regions, subject to contrast checks. Pale ramp colors remain fills or
  low-emphasis shapes rather than small text.
- Use the preset's `dark` roles on dark cards and complete dark scenes. Background gradients,
  textures, and light regions may derive from preset roles without changing data or accent
  identities; follow [Background system](background-system.md) for local reading protection.

<a id="shared-visual-weight"></a>

## 所有配色共用的轮廓、字重和字号

所有预设统一采用清楚、厚实的主体轮廓。切换配色时，保留已确认的构图、镜头及轮廓和文字的视觉分量，不额外推导细线图标、轻字重或低对比界面风格。各预设保留自己的颜色和语义角色；字体默认选择见 [字体接入](typography-and-fonts.md)。

下表以 1920×1080 画面中完成组件和镜头变换后的尺寸为准。其他分辨率按输出比例换算。

| 用途 | 默认线宽 | 允许范围 |
| --- | --- | --- |
| 主体外轮廓、主要容器和关键状态框 | 8 px | 6 px～10 px |
| 关系连线、箭头和主体内部结构 | 6 px | 4 px～6 px |
| 次要细节和辅助分隔 | 4 px | 3 px～4 px |

承载解释的轮廓和连线不得低于对应下限。细网格和真实界面的边框可按用途保留细线，不能用这个例外绘制主要主体。平面实心造型可以不加描边，以清楚的形状边界承担识别任务。

主体轮廓使用按当前阅读区域解析的 `primary` 或 `ink`，稳定阅读时透明度至少为 0.9。当前重点可用对应明暗模式的 `accent`。`line`、`quiet` 和 `faint` 只用于辅助结构或明确降权的背景；不要拿低透明度网格色画主要轮廓。入场、退出和明确降权阶段不受稳定阅读透明度限制。

暗色卡片与整幅暗色场景使用对应预设的浅色文字与轮廓角色，继续遵守相同的线宽、字重和对比度要求。渐变或素材背景按 [前景适配](background-system.md#按阅读区域解析前景) 检查局部区域，不直接沿用浅色场景的深色文字。

标签、标题和字幕统一使用思源黑体 SC Bold 700 的真实文件。Regular 400 用于非关键长说明；Light 不用于视频正文。按已接入的真实字体文件声明字重，关闭浏览器合成粗体和斜体。标题以更大字号、位置和间距建立层级。

字号同样按完成变换后的 1080p 画面检查：主体标签至少 32 px，字幕至少 42 px，次要说明至少 28 px。标题用更大字号、位置和间距建立层级；保留主文件对标题数量的限制。主要文字用当前阅读区域的 `ink`，不额外降低透明度；次要说明可用通过对比度检查的 `mutedInk`。缺少空间时简化内容或重排，不能继续缩小关键文字。

把参数集中放在项目主题或视觉配置中，并让组件读取。例如：

```ts
const visualWeight = {
  stroke: {outline: 8, connector: 6, detail: 4},
  outlineOpacity: 1,
  fontWeight: {title: 700, label: 700, caption: 700, note: 400},
  fontSize: {label: 36, caption: 46, note: 30},
};
```

数值不是检查源码字面量的规则。组件和镜头累计缩放为 `s` 时，局部线宽乘以 `s` 才是对应画面线宽；必要时用 `目标线宽 / s` 补偿。CSS 边框和文字也检查父级变换。不要同时套用多种补偿，造成线宽翻倍。

在 960×540 预览中，默认主体轮廓、连线和细节应分别约为 4 px、3 px 和 2 px。先检查最小主体、最远的必要阅读镜头和字幕，再做全片。真实截图、需要忠实复现的 UI、代码及来源图表保留原字体和边框，另检查整体阅读尺寸。

## Porcelain · 青瓷蓝（旧项目兼容）

Status: `LEGACY`. Retain this definition for existing compositions. Select an active preset
when creating a video or redesigning the palette of an existing one.

Logic: `ordinal`. Keep the hue stable and let lightness express an ordered value. Use for a single
series, progress, time series, ranking, heat, or other ordered data. Four ordinal levels are clean;
more than four categories should not be assigned distinct blue levels.

```text
BG        #F7F2EB
TXT       #081F5C
MUT       rgba(8,31,92,.60)
LAB       rgba(8,31,92,.72)
FAINT     rgba(8,31,92,.32)
FLOOR     rgba(8,31,92,.24)
QUIET     rgba(8,31,92,.15)
TRACK     rgba(8,31,92,.12)
GRID      rgba(8,31,92,.16)
DATA      #334EAC
DATA2     #7096D1
HERO      #081F5C
HERODK    #7096D1
FAINTDATA #BAD6EB
BEAD      #7096D1
HALO      rgba(247,242,235,.92)

CAT4      #081F5C / #334EAC / #7096D1 / #BAD6EB
CAT3      #334EAC / #7096D1 / #BAD6EB
HEAT      #334EAC / #7096D1 / #BAD6EB
SER       #334EAC / #081F5C / #7096D1 / #BAD6EB / #D0E3FF /
          rgba(51,78,172,.4)
RAMP      #BAD6EB / #7096D1 / #334EAC / #081F5C
DRAMP4    #D0E3FF / #BAD6EB / rgba(247,242,235,.26)
RAMPDK    rgba(247,242,235,.26) / rgba(247,242,235,.42) /
          rgba(247,242,235,.60) / rgba(247,242,235,.84) / #7096D1
```

`RAMP` is intentionally four steps: `#D0E3FF` is only 1.16:1 away from `#BAD6EB`, so it stays
in `SER` as a minor series tone and never acts as a ramp level. For two-sided comparisons
(before/after, us/them) run the focal series in the blue ladder and the reference side in the
local ink family: `TXT` on light surfaces or `HL`/`LABEL` on dark surfaces. Separate the sides
by label, position, or geometry.

Dark variant:

```text
CARDBG    #081F5C
DK8       #EDEFF1 / #D5DBE2 / #BCC7D7 / #9EB3CD /
          #809EC6 / #6C93C7 / #4D82C6 / #3472C2
HL        #EDEFF1
LABEL     #9EB3CD       SUB        #809EC6
SRCROW    #3E5A8F       RULE       #1B3159
LINK_SAME #32517B       LINK_CROSS #263E5E
LINK_HEAVY #3B6091      LINK_FAINT #213650
```

## Palm · 椰林绿

Logic: `categorical`. Use hue and saturation to separate a small number of unordered categories.
The palette is low-saturation green/yellow; `HERO` is amber and means “the one to notice,” not a
peer category. Four categories are clean, five or six are marginal, and more than six should use a
different representation or the neutral fallback behavior.

```text
BG        #F0EFEB
TXT       #58402E
MUT       rgba(88,64,46,.60)
LAB       rgba(88,64,46,.72)
FAINT     rgba(88,64,46,.32)
FLOOR     rgba(88,64,46,.24)
QUIET     rgba(88,64,46,.15)
TRACK     rgba(88,64,46,.12)
GRID      rgba(88,64,46,.16)
DATA      #43593B
DATA2     #58402E
HERO      #B07D0F
HERODK    #F2D17E
FAINTDATA #ACAD79
BEAD      #77835A
HALO      rgba(240,239,235,.92)

CAT4      #43593B / #77835A / #ACAD79 / #F2D17E
CAT3      #43593B / #929960 / #F2D17E
CAT3L     #43593B / #77835A / #ACAD79
HEAT      #43593B / #929960 / #F2D17E
SER       #43593B / #77835A / #F2D17E /
          #ACAD79 / #58402E
RAMP      #E5D89A / #ACAD79 / #77835A / #43593B
SEG3      #43593B / #77835A / #ACAD79
ZONE3     #ACAD79 / #929960 / #43593B
RAMPDK    rgba(240,239,235,.26) / rgba(240,239,235,.42) /
          rgba(240,239,235,.60) / rgba(240,239,235,.84) / #F2D17E
DRAMP4    #F2D17E / #ACAD79 / rgba(240,239,235,.55) /
          rgba(240,239,235,.26)
```

Dark variant:

```text
CARDBG    #28311F
DK8       #F0EFE9 / #DDDBC9 / #C8CAA8 / #AFB885 /
          #92A763 / #7EA056 / #658D49 / #4F7D3E
HL        #F2D17E
LABEL     #ACAD79       SUB        #92A763
SRCROW    #5A6B47       RULE       #38452C
LINK_SAME #405333       LINK_CROSS #334329
LINK_HEAVY #4C6340      LINK_FAINT #2C3823
```

For new or redesigned videos, do not use Palm's dark olive `CARDBG` (`#28311F`) or olive dark-stage
fills as full-screen dark backgrounds; follow [Background system](background-system.md) and use a
pure neutral charcoal (`#161616`, `#1A1A1A`) or warm dark charcoal (`#201D1B`, `#24201C`) stage
instead.

Do not use `#B07D0F` and the olive tones as two equal categories. Their roles are deliberately
different: amber jumps forward and olive recedes. The amber was deepened from `#D4A017` on
2026-10-23 because the original value measured only 2.38:1 on white, below the 3:1 boundary
threshold; `#B07D0F` measures about 3.6:1 and may also carry large text. The old six-step
`RAMP6` was retired the same day: adjacent olive steps measured 1.30–1.58:1 apart and blur
together in compressed video, so `RAMP` is now a four-step ladder with wider gaps. `#5A7049`
and `#929960` remain valid inside dark-card internals and `CAT3`/`HEAT`, where their neighbors
are far enough away.

## Wire · 编辑部红

Logic: `mono+accent`. Black and gray carry the complete data ladder; the fluorescent orange-red
`HERO` marks exactly one peak, result, NET, or other focal element. The palette has room for a gray
ladder, but only one orange focal point.

```text
BG        #F0F0EE
TXT       #1F1E1C
MUT       rgba(31,30,28,.60)
LAB       rgba(31,30,28,.72)
FAINT     rgba(31,30,28,.32)
FLOOR     rgba(31,30,28,.24)
QUIET     rgba(31,30,28,.15)
TRACK     rgba(31,30,28,.12)
GRID      rgba(31,30,28,.16)
DATA      #22211F
DATA2     #8F8E86
HERO      #F5572F
HERODK    #F5572F
FAINTDATA #C0BFB7
BEAD      #8F8E86
HALO      rgba(240,240,238,.92)

CAT4      #F5572F / #22211F / #8F8E86 / #C0BFB7
CAT3      #F5572F / #22211F / #8F8E86
CAT3L     #F5572F / #22211F / #6E6D66
HEAT      #F5572F / #6E6D66 / #C0BFB7
SER       #22211F / #8F8E86 / #C0BFB7 / rgba(34,33,31,.52) /
          #DBDAD3 / rgba(34,33,31,.3)
RAMP      #DBDAD3 / #C0BFB7 / #8F8E86 / #22211F / #F5572F
DRAMP4    #F5572F / #C0BFB7 / #8F8E86 / rgba(240,240,238,.26)
RAMPDK    rgba(240,240,238,.26) / rgba(240,240,238,.42) /
          rgba(240,240,238,.60) / rgba(240,240,238,.84) / #F5572F
```

Dark variant (added 2026-10-23):

```text
CARDBG    #1F1E1C
DK8       #ECEBE7 / #D8D7CF / #C9C8C0 / #B3B2AA /
          #9C9B93 / #85847D / #6E6D66 / #585753
HL        #ECEBE7
LABEL     #C9C8C0       SUB        #9C9B93
SRCROW    #4A4944       RULE       #3A3935
LINK_SAME #45443F       LINK_CROSS #353431
LINK_HEAVY #504F4A      LINK_FAINT #2E2D2A
```

Dark surfaces keep the same orange `#F5572F` as the single focal state — it measures about
5.0:1 on `CARDBG`, stronger than on the light background. Background gradients may derive from
the neutral light and dark roles; preserve the single orange focal role.

## Paper · 暖纸多彩

Logic: `categorical`. Warm-white paper, neutral ink, and six distinct category colors support
AI explainers, model comparisons, technical processes, and data stories. The background and
six colors below are sampled from the supplied reference image; text and structural roles
are adapted for video readability. The optional outer matte is `#E8E5DC`.

```text
BG        #FAFAF8
TXT       #30312F
MUT       #65645F
LAB       #65645F
FAINT     rgba(48,49,47,.32)
FLOOR     rgba(48,49,47,.24)
QUIET     rgba(48,49,47,.15)
TRACK     rgba(48,49,47,.12)
GRID      rgba(48,49,47,.14)
DATA      #827DBD
DATA2     #2978D5
HERO      #EB6834
HERODK    #FF9A70
FAINTDATA #EDA100
BEAD      #1BB079
HALO      rgba(250,250,248,.96)

CAT6      #827DBD / #8F2E28 / #EB6834 / #EDA100 / #1BB079 / #2978D5
CAT4      #827DBD / #EB6834 / #1BB079 / #2978D5
CAT3      #827DBD / #EB6834 / #2978D5
HEAT      #DED9EF / #B1A8D6 / #827DBD / #51467B
SER       #827DBD / #8F2E28 / #EB6834 / #EDA100 / #1BB079 / #2978D5
RAMP      #DED9EF / #B1A8D6 / #827DBD / #51467B
DRAMP4    #C9C3EF / #B1A8D6 / rgba(250,250,248,.55) /
          rgba(250,250,248,.26)
RAMPDK    rgba(250,250,248,.26) / rgba(250,250,248,.42) /
          rgba(250,250,248,.60) / rgba(250,250,248,.84) / #C9C3EF
```

Use two or three category colors in an ordinary process shot; all six are available when a
comparison needs them. Keep each object's color across scenes. Categories express identity,
not rank, magnitude, or a built-in success/failure judgment. `HERO` is the default accent for
components that require one; orange remains a peer category in multiseries charts. Highlight
the current subject with scale, position, an ink outline, or lower emphasis on other subjects.

Use `ink` for main words and captions, and `mutedInk` for secondary explanations. Gold, green,
and orange are fills rather than small-text colors. A key boundary must reach 3:1 against its
neighbor: use an ink outline for light fills. Essential thin chart curves may use the dark
purple `#51467B`, brick red `#8F2E28`, or blue `#2978D5`; when all six category colors are
needed, separate them with ink contours, labels, or small-multiple charts. Sparse grids stay
in `GRID`. Enlarge and thicken lines for the final video size, and simplify dense hatching.

The `RAMP` and `HEAT` arrays describe ordered values within one purple family. Keep labeled,
well-separated levels; use position, length, or a printed value when adjacent lightness steps
are insufficiently distinct at preview size.

Semantic state overrides within this preset:

```text
success = #1BB079
warning = #EDA100
danger  = #8F2E28
```

Pair state colors with labels, icons, or visible actions. In a category comparison, preserve
category identity and show state through those additional cues.

Dark variant:

```text
CARDBG    #201D1B
DK8       #FAFAF8 / #E8E5DC / #D7D3C9 / #BEBAB0 /
          #A5A196 / #8C887E / #736F65 / #5A574F
HL        #FAFAF8
LABEL     #E8E5DC       SUB        #BEBAB0
SRCROW    #5A574F       RULE       #8C887E
LINK_SAME #8C887E       LINK_CROSS #736F65
LINK_HEAVY #A5A196      LINK_FAINT #5A574F
DKSER     #C9C3EF / #E7A49B / #FF9A70 / #F4C34F / #64D3A8 / #7FB3F0
```

For dark cards or complete dark scenes, set `dark.surface = CARDBG`, `dark.series = DKSER`,
`dark.highlight = HERODK`, and `dark.line = RULE`. Resolve `dark.ink = HL` and
`dark.mutedInk = LABEL` for text. `CARDBG` was updated from `#30312F` (`G > R > B`) to `#201D1B`
so dark scenes carry zero blue and stay warm/neutral without shifting gray-green under 8-bit
`yuv420p` encoding; pure neutral `#161616` or `#1A1A1A` is also acceptable for dark stages. Avoid
compositing hard-edged colored circles or green translucent overlays onto dark stages. The category
order in `DKSER` matches `SER`, retaining identities between light and dark scenes.

## Teal–Orange · 青橙对照

使用白底、炭黑文字和青橙双色。配色取自用户提供的 BlankBio 案例图，并为视频文字和图表调整对比度。适合 A/B 对比、两个模型的结果和改版前后。

配色逻辑为 `categorical`。按比较顺序用青色标记第一组，橙红标记第二组。从对象标签到散点和条形图，保持每组颜色一致。用组名和位置辅助辨认，用描边或动作突出当前重点。

```text
BG        #FAFAFA
TXT       #333332
MUT       #62625F
LAB       #62625F
FAINT     rgba(51,51,50,.32)
FLOOR     rgba(51,51,50,.24)
QUIET     rgba(51,51,50,.15)
TRACK     rgba(51,51,50,.12)
GRID      rgba(51,51,50,.14)
DATA      #2B99A5
DATA2     #D5432A
HERO      #333332
HERODK    #FAFAFA
FAINTDATA #B9E3E6
BEAD      #2B99A5
HALO      #FFFFFF

CAT2      #2B99A5 / #D5432A
SER       #2B99A5 / #D5432A
GROUP_INK #167D88 / #C13A27
HEAT      #DADAD6 / #A3A29D / #6C6C68 / #333332
RAMP      #DADAD6 / #A3A29D / #6C6C68 / #333332
```

浅底的彩色组名和数值按组使用 `GROUP_INK`，普通文字和字幕用 `TXT`。散点和条形图用对应组的实色。青橙交界处用间距、描边或分面保留各组边界。可在大图或卡片边缘加一层低透明度的同色柔光，文字和数据标记保留清楚的边缘。用中性灰阶表达独立于两组身份的有序数值。

`success`、`warning` 和 `danger` 均使用中性强调色，浅底取 `HERO`，深底取 `HERODK`。用文字、图标或可见动作区分状态。

深色版本使用偏暖深炭黑底（`#201D1B`，也可按需使用纯中性炭黑 `#161616` / `#1A1A1A`，避免发绿或发蓝）。按 `SER` 的顺序使用 `DKSER` 绘制两组数据和对应的彩色组名，普通文字用 `HL` 或 `LABEL`。

```text
CARDBG    #201D1B
DK8       #FAFAFA / #E7E6E3 / #C8C7C3 / #A3A29D /
          #84837E / #6C6C68 / #575653 / #454441
HL        #FAFAFA
LABEL     #C8C7C3       SUB        #A3A29D
SRCROW    #454441       RULE       #575653
LINK_SAME #575653      LINK_CROSS #454441
LINK_HEAVY #84837E     LINK_FAINT #3B3A37
DKSER     #64CCD3 / #FF9279
```

## Selection and fallback

1. Select by the spoken content, data shape, and tone:
   - paired A/B, model-to-model, or before/after comparison with two persistent groups → `teal-orange`;
   - ordered data, time series, progress, ranking, or a single metric → `paper` with its single-hue `RAMP` where lightness encodes value;
   - up to four unordered categories → `palm`;
   - restrained black/gray composition with one controlled visual focus → `wire`;
   - AI and tech news, tool tutorials, product updates, comparisons, or conclusion-led
      explainers → `paper`;
   - semantic fit is unclear → `paper`.
2. For ambiguous or high-cardinality cases, use labels, position, length, area, or repeated data
   tones to distinguish items. Reserve `ramp` for ordered values.
3. The word “Morandi” is a legacy reference, not an active selection keyword. Do not load or copy
  `morandi-legacy.md` in the active workflow.

## Exceptions and QC

Real UI colors, source evidence, user-provided assets, and neon/reference-reconstruction colors may
remain unchanged when changing them would make the evidence inaccurate. Mark those colors as
`source`, `ui`, or `reference` exceptions. Authored geometry, labels, and data states use the
selected preset's roles for the current reading surface. Authored backgrounds, light regions,
and reading protection may derive from those roles under [Background system](background-system.md);
media backgrounds retain their source colors.

Check body text at `4.5:1`, large text at `3:1`, and key boundaries or interactive states at
`3:1` against their adjacent color. The light colors in the ramps are intentionally shape-oriented;
do not use them as small text merely because they are in the theme.

Check contrast against the composited local background throughout the reading interval. For
gradients, textures, moving media, and transitions, sample the least readable regions and moments
under [Dynamic readability](background-system.md#检查动态可读性), then watch the reading window
at normal speed. A palette's original solid-background contrast is not sufficient evidence.
