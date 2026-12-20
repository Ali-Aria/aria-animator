# 项目字体

运行 `python "<技能目录>/scripts/setup.py" --install-fonts --project "<视频目录>"`，将已校验的两份思源黑体 SC 和许可证复制到项目的 `public/fonts/source-han-sans/`。保留旧片的字体和加载组件。

浏览器渲染时，在 Composition 内用 `src/SourceHanFont.tsx` 的 `SourceHanFont` 包裹画面。原生导出使用相对路径的 @font-face，按[字形覆盖与子集](typography-and-fonts.md)准备并验证。子集路径与完整字体二选一，避免重复加载。标题、标签和字幕用真实 700。
