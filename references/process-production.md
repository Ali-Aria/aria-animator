# process 制作与接入

本文件负责运行时、参数消费和组件生命周期。动作与时间配置见 [动作编排](motion-production-patterns.md)。

## 按方案实现与复用

先按 [口播选镜](ui-motion-shot-library.md) 从 `assets/video-shotcraft/` 选定卡片与样式，读取准确源码后改编。只复制实际使用的源码、共享组件和纹理，项目运行不依赖技能安装目录。

`assets/motion-support/src/runtime.ts` 保留通用时间控制；它不选择镜头。上游镜头没有 `motionProfile` 参数时，由项目适配层映射事件与局部时间，保留卡片主动作的阶段与缓动。

## 消费动作参数

`motionClock()` 的返回值须进入控制器，或实现等效的帧驱动控制。下面消费错峰、入场时长、位移倍率和动作进度：

```tsx
const clock = motionClock(displayFrame, fps, {
  motionProfile: plan.motionProfile ?? 'process',
  timingSeconds: plan.timingSeconds,
});
const onset = event.startFrame / fps + index * clock.stagger;
const entry = clock.progress('entry', {start: onset, duration: clock.entry});
const y = targetY + (1 - entry) * 50 * clock.profile.amplitude;
const action = clock.progress('action', {
  start: event.startFrame / fps,
  duration: event.durationInFrames === undefined
    ? clock.action
    : event.durationInFrames / fps,
});
```

`action` 应控制实际传递、拆分、装配或状态变化。仅填写 `process`、改标签或改变透明度，无法实现计划中的过程。

在编排计划中记录 `runtimeBindings`，指出参数消费和事件实现的位置：

```json
{
  "runtimeBindings": [
    {"file": "src/motion/direction.tsx", "symbol": "directedClock", "consumes": ["entry", "stagger", "profile.amplitude"]},
    {"file": "src/ProcessWorld.tsx", "symbol": "ProcessWorld", "events": ["request-travel", "findings-assemble"]}
  ]
}
```

## 截图进出场

按 [证据展示规则](code-motion-design.md#展示证据图片) 布置图层，从 `assets/motion-support/src/` 复制 `EvidenceTransition.tsx`、`evidence.ts` 和 `runtime.ts`。这是完整证据阅读的基础层，不承担镜头选型。

```tsx
<EvidenceTransition
  time={displayFrame / fps}
  start={readingStartSeconds}
  end={readingEndSeconds}
  motionProfile="process"
>
  <Img src={source} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
  <SourceAlignedEmphasis />
</EvidenceTransition>
```

`start` 是入场已落稳的时间，`end` 是出场开始的时间。默认入场在 `start - 0.4` 秒至 `start` 秒完成，出场在 `end` 秒至 `end + 0.3` 秒完成。阅读窗口沿用原计划，过渡放在窗口外；冲突时调整过渡并记录原因。

入场默认 ease-out-back，略微越位后落稳；出场默认 ease-in-out。用户要求静态展示时传入 `enabled={false}`。

组件须覆盖完整过渡窗口。原来的 `start <= time < end` 挂载条件会截断动画。连续截图可在过渡中交叠，由新图接管；截图退出前让下一主体就绪。

### 防止进出场露底与闪烁

截图和强调层共用移动容器；整屏底色使用固定屏幕遮罩。遮罩覆盖量按 `evidenceMatte()` 计算，并在视窗边界截断。入场回弹越过零点时保持整屏覆盖，避免移动底板的另一侧露出旧画面。阅读期保持零位移。

区分“返回原过程”和“退出后进入新场景”。返回原过程时保留原世界；进入新场景时，在证据完全覆盖画面后准备并交接底层，退出直接揭示下一场景。禁止先露出旧画面，再在退出末尾硬切。

以下示例用于不透明整屏证据与两个独立场景。`start` 是已落稳的阅读起点，此时交接不可见。若证据透明或只占局部，使用独立转场；同一连续世界仍保留原控制器。

```tsx
const time = displayFrame / fps;
const showNext = time >= evidenceWindow.start;
return <>
  {showNext ? <NextScene time={time} /> : <PreviousScene time={time} />}
  <EvidenceTransition time={time} {...evidenceWindow}>
    <EvidenceImageAndEmphasis />
  </EvidenceTransition>
</>;
```

将交接帧和下一场景就绪时间写入边界计划。不得依赖随机加载、渲染顺序或播放器缓存掩盖切换；图片与字体在对应帧完成加载后才交付渲染结果。

## 场景转场

从新库的 `transition` 类别选择符合前后语义与空间关系的卡片，例如 `line-carry-transition` 或 `bottom-push-stack-wipe`。读准确源码，将示例的前后内容改为本次真实场景。简单过场可自行实现，不依赖已移除的旧模板。

按 [切换规则](scene-organization.md#画面切换默认规则) 接入真实前后场景与边界窗口。两侧图层覆盖完整过渡，字幕和音频保持各自时间线；转场窗口结束后移除旧场景，避免未运动的旧背景残留。

同一过程继续使用共享世界。转场不能替代已计划的主体传递或变形；空间接续按 [场景组织](scene-organization.md) 实现。

完成接入后按 [制作检查](production-and-qc.md) 验证参数消费、实际画面与截图生命周期。
