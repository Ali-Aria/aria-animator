<h1 align="center">阿梨动画机 2.0</h1>

<p align="center"><strong>把主题、资料或定稿，制作成可编辑的 2D 动画讲解视频。</strong></p>

<p align="center">
  <a href="SKILL.md"><img src="https://img.shields.io/badge/Skill-aria--animator--v2-3B5CCC?style=flat-square" alt="Skill: aria-animator"></a>
  <a href="https://github.com/Ali-Aria/aria-animator/stargazers"><img src="https://img.shields.io/github/stars/Ali-Aria/aria-animator?style=flat-square&amp;label=Stars&amp;color=E58B2A" alt="GitHub Stars"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MITNC--1.0-B42318?style=flat-square" alt="License: MITNC-1.0"></a>
  <a href="references/shared-dependencies.md"><img src="https://img.shields.io/badge/React-2D-149ECA?style=flat-square&amp;logo=react&amp;logoColor=white" alt="React: 2D"></a>
  <a href="references/shared-dependencies.md"><img src="https://img.shields.io/badge/Video-Remotion-5B5BD6?style=flat-square" alt="Video: Remotion"></a>
</p>

给一个主题、一段定稿或一组截图，生成带配音、字幕与音效的可编辑动画讲解视频。

## 选择版本

| 版本 | Git 分支 | 安装文件夹和调用名 | 适用场景 |
| --- | --- | --- | --- |
| 1.x 经典版 | main | `aria-animator` | 维护旧片，沿用霞鹜文楷和原 59 个镜头 |
| 2.0 | v2 | `aria-animator-v2` | 新片选风格、动态讲解、截图框选与原生导出 |

两个版本可同时安装。在宿主的 skills 目录中按需执行对应命令，已有的目录跳过。远端安装需要对应分支已发布。本地安装可直接将相应完整版本复制到表中独立目录，不要覆盖原目录或在旧目录切换分支。

```sh
git clone --branch main --single-branch https://github.com/Ali-Aria/aria-animator.git aria-animator
git clone --branch v2 --single-branch https://github.com/Ali-Aria/aria-animator.git aria-animator-v2
```

也可以把仓库链接发给助手，附上“安装阿梨动画机 2.0，选择 v2 分支并保留经典版”。重新加载后，按名称调用。

> 用 $aria-animator-v2 把这份资料做成讲解视频，先给我看口播和风格帧。

> 用 $aria-animator 继续修改之前的项目，保留原风格和配音。

2.0 未选目录时读取旧版保存位置。另选目录只写 `.aria-animator-v2/locations.json`。选择同一目录时两版共用豆包配置和发音词典，修改这些共享文件会影响两版。新字体安装在独立子目录，旧片保留原字体。需要完全隔离时选择不同成品目录，检查共享库环境变量是否覆盖选择。

## 2.0 的制作流程

1. 先核对资料和事实，新闻稿补充真实证据清单，输出口播正文和稿外节奏表。
2. 确认口播后沿用豆包语音合成 2.0，也可直接使用成品音频。按实测时长安排停顿、字幕与动作。
3. 用代表内容渲染 2～3 个风格方向供选择。默认使用思源黑体 SC，背景和布局随内容变化。
4. 从 124 张镜头卡、150 种样式中选择动作，用截图框选、对象变化和连续镜头讲清过程。按动作安排音效。
5. 交付完整低清预览。确认后导出正式版，检查长静止、响度、解码和画面可读性，保留可编辑工程。用户可明确跳过相应确认。

详见 [制作规则](SKILL.md)、[确认节点](references/review-checkpoints.md) 和 [镜头检索](references/ui-motion-shot-library.md)。

## 首次使用

按 [安装引导](AGENTS.md) 选择成品保存目录。Python 3.10+ 可离线初始化和校验字体。已有目录记录时省略 `--workspace-root`。

```sh
python scripts/setup.py --workspace-root "<成品保存目录>" --install-fonts
```

在输出的 `tts_config_path` 本地填写音色 ID 和 API Key。参见[豆包配置](references/doubao-tts.md)。安装不会合成语音。不要把密钥发给助手或提交到项目。

制作需要 Node.js 22.18+、npm、[项目依赖](references/shared-dependencies.md)、FFmpeg 和 ffprobe。浏览器渲染使用 Chrome 或 Chromium。可选 [Kinetograph 0.3.0](references/kinetograph-export.md) 原生导出与 NVENC。字体子集另需 fontTools 和 Brotli。检查使用 [验收清单](references/layout-and-acceptance.md)。

> [!NOTE]
> **普通用户仍可在 Claude Code 中使用阿梨动画机。** 根据 [MITNC-1.0 第 2(c) 条](LICENSE#L61-L70)，你可以为自己的项目选择工具。Anthropic 及其关联方不会因此获得留存本项目内容或用其训练、评估模型的权利。

## 来源与许可证

本 Skill 基于 [vibe-motion/remotion-code-motion-explainer](https://github.com/vibe-motion/remotion-code-motion-explainer) 修改。原项目由 [Bingo](https://github.com/DWCD-Bingo) 创建。

经典版引入首次使用引导、共享配置、豆包语音合成 2.0 和内置中文口播写作。2.0 保留这些能力，增加了风格帧选择。

Ali-Aria 的原创内容和修改部分采用 [MIT + NO CLAUDE 许可（MITNC-1.0）](LICENSE)。

原项目及旧镜头库保留 [MIT 许可](assets/shot-library/LICENSE)，镜头库来源见 [SOURCES.md](assets/shot-library/SOURCES.md)。随附的 Three.js 源码保留[原 MIT 许可](assets/three-shader-starter/src/vendor/THREE-LICENSE.txt)。霞鹜文楷采用 SIL Open Font License（OFL）1.1，下载和复制字体时请一并保留许可证。

2.0 内置 [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) 的[固定快照](assets/video-shotcraft/SOURCE.json)，保留 [Apache-2.0](assets/video-shotcraft/LICENSE)。思源黑体 SC 2.005 的[来源](assets/fonts/source-han-sans/source.json)和 [OFL](assets/fonts/source-han-sans/OFL.txt) 随字体提供。
