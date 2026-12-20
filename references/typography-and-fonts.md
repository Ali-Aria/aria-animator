# 字体接入

## 默认字体与真实字重

新制作以思源黑体 SC（Source Han Sans SC）作为主要字体，适用于全部配色。标题、中文主体标签、字幕和关键中英混排使用真实 Bold 700。Regular 400 用于非关键长说明。字号、位置和间距区分标题与正文；所有配色统一按 [轮廓、字重和字号规范](color-presets.md#shared-visual-weight) 检查。

内置字体位于 `assets/fonts/source-han-sans/`，来自 [Adobe 官方仓库](https://github.com/adobe-fonts/source-han-sans)，版本为 2.005。`source.json` 记录来源、版本、真实字重和 SHA-256；`OFL.txt` 随字体保留。

| 文件 | 真实字重 | 用途 |
| --- | --- | --- |
| `SourceHanSansSC-Bold.otf` | 700 | 标题、主体标签和字幕 |
| `SourceHanSansSC-Regular.otf` | 400 | 非关键长说明 |

两份都是静态字体。每份文件只声明自己的字重，不得声明为 `100 900` 可变字体，也不请求没有对应文件的 500、600、800 或 900。关闭浏览器合成粗体和斜体。

真实截图和需要忠实复现的 UI 保留原字体。代码、终端、路径和需要逐位比较的数字可使用项目已有的本地等宽字体，并记录用途。用户指定字体优先。维护旧片时，只在本次涉及字体的范围接入，不主动替换全片。

## 准备项目字体

优先复用内置文件，无需安装系统字体或修改共享依赖。字体须存入项目 `public/fonts/`，渲染时只读本地文件。

需要精简体积时，使用技能自带脚本。将口播、标签、标题、版本号和字幕中全部待显示字符纳入输入。支持重复传入 `--text`，也可传入包含文字的 UTF-8 源文件。

```powershell
python <技能目录>/scripts/prepare_source_han_sans.py --text voiceover.txt --text src/Film.tsx --output public/fonts
```

脚本使用已有 `fontTools` 和 Brotli，检查两份原字体的校验值、真实字重和字形覆盖，再生成两份 WOFF2、`source-han-sans.css`、`source-han-sans-fonts.json` 和许可证。子集家族名为 `Aria Sans Subset`，CSS 名称为 `AriaSans`，字重为 400 和 700。修改显示文案后重新生成，避免沿用缺字的旧子集。

依赖缺失时不自动安装。可将内置完整 OTF 和许可证复制进项目，按同样的字重映射声明 `@font-face`，格式为 `opentype`，并检查全部待显示字符的覆盖。原始 OTF 不改名、不修改，CSS 可使用项目内的统一家族别名。

## 接入 Remotion

生成的 CSS 假定与字体文件同目录，路径为相对路径。可以在项目入口加载本地 CSS，也可在 React 中声明两条 `@font-face`。原生导出在 Windows 上直接用 /fonts/aria-sans-bold.woff2 和 /fonts/aria-sans-regular.woff2。浏览器版可用 `staticFile()` 解析文件，示例如下：

```tsx
<style>{`
  @font-face {
    font-family: AriaSans;
    src: url('${staticFile('fonts/aria-sans-regular.woff2')}') format('woff2');
    font-weight: 400;
    font-style: normal;
    font-display: block;
  }
  @font-face {
    font-family: AriaSans;
    src: url('${staticFile('fonts/aria-sans-bold.woff2')}') format('woff2');
    font-weight: 700;
    font-style: normal;
    font-display: block;
  }
`}</style>
```

在画布容器与 SVG 文字统一设置 `fontFamily: 'AriaSans'`、`fontWeight: 700` 和 `fontSynthesis: 'none'`；非关键长说明明确使用 400。检查复用组件的局部样式，覆盖其中遗留的字体和字重。语义元素如 `strong` 和 `h1` 也要明确字重，防止浏览器请求不存在的粗体。

注册字体后，按项目已有的 Remotion 字体加载机制等待相应文件加载完成，再进行文字测量和渲染。使用 `document.fonts.load()` 时，以 `delayRender()` / `continueRender()` 等待实际使用的 400 和 700 字重；加载失败必须报错。异步字体加载仅用于准备资源，不参与帧驱动动画。

## 字形与阅读检查

逐项核对实际使用的中文、英文、数字、全半角标点和符号。缺字时列出字符与 Unicode 码位，给具体字符接入有覆盖的本地后备字体；不要静默混用系统字体。后备字体及用途写入项目检查记录。子集脚本遇到缺字会在写入输出前停止。

在交付尺寸与 960×540 预览查看最长字幕和最密标签，确认黑体笔画、字腔和标点清楚，关键字仍可辨认。阅读不清时，先增大字号、使用 `ink`、简化文字或重排布局。不要用重复文字叠印、描边或阴影伪造粗体。
