# 镜头库维护

本技能使用 `assets/video-shotcraft/` 中固定版本的镜头卡和源码。普通制作按 [口播选镜](ui-motion-shot-library.md) 与 [制作检查](production-and-qc.md) 执行。

## 更新和验证

更新时先检查上游卡片、样式、准确源码和依赖，再替换当前快照。同步 `gallery/api/library.json`、`bindings.json`、镜头卡、引用的 demo、共享组件与纹理，并更新 `SOURCE.json` 的提交号和校验值。保留 Apache-2.0 许可证。不导入已下架 `_legacy`，不覆盖本技能的口播、字体、配音和交付规则。

运行 `python <技能目录>/scripts/shotcraft_catalog.py --check`，检查卡片、样式、源码、相对依赖和快照校验值。新增或变化的源码使用现有依赖做类型检查与代表渲染。依赖缺失按共享依赖规则报告，不自动安装。

用当前内容验证动作前、中、后与边界。换中文后复查字号、字宽和锚点；换帧率后复查真实秒数。涉及模拟、随机或相机时检查反向、重复跳帧；通用组件再使用另一组内容复查。结构检查、渲染成功和视觉判断分开记录，未观看的镜头记为 `not-reviewed`。

## 时间和证据基础层

`assets/motion-support/` 只保存通用时间控制、完整证据阅读与相关回归检查，不包含旧镜头组件。修改这些基础层后运行：

```powershell
node --test <技能目录>/assets/motion-support/tests/motion-runtime.test.mjs <技能目录>/assets/motion-support/tests/evidence-motion.test.mjs
```

截图仍需以实际素材和高对比背景检查阅读停稳、回弹露底、强调对齐、退出回闪和下一场景就绪。基础层测试不替代成片验收。


## 历史共享世界示例

以下 Three.js 示例用于维护历史实现或用户明确要求的 3D 制作。新 2D 项目使用 [场景组织](scene-organization.md)。

生命周期接入见 `assets/three-shader-starter/src/OrganizedFixture.tsx`。沿用 [共享依赖](shared-dependencies.md) 和 [连续运动](continuous-motion.md) 中的 Node.js 要求，在该 starter 目录运行：

```powershell
node --test tests/scene-director.test.mjs tests/motion-runtime.test.mjs
npx --no-install tsc --noEmit
npx --no-install remotion render src/organization-index.tsx SharedWorldLinear30 out/shared-world-linear.mp4 --scale=0.5 --codec=h264 --crf=26 --concurrency=2
npx --no-install remotion render src/organization-index.tsx SharedWorldCorner60 out/shared-world-corner.mp4 --scale=0.5 --codec=h264 --crf=26 --concurrency=2
```

两个无配音示例各 12 秒，分别使用直线和转角布局。同一资料束经过三个区域、两次章节移动，最后拉远显示整体。
运行记录在 `assets/three-shader-starter/organization-validation.json`。
每次验证至少检查两次有意义的接续，覆盖主动作、阅读状态和镜头移动。实际边界检查按 [制作检查](production-and-qc.md#检查跨段镜头) 执行。
