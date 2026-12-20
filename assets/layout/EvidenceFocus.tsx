import type { CSSProperties } from 'react';
import { Easing, Img, interpolate, spring } from 'remotion';

export type EvidenceBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type EvidenceFocusCue = {
  id: string;
  /** 与 frame prop 使用同一时钟，endFrame 为开区间。 */
  startFrame: number;
  endFrame: number;
  /** 目标区域在原图中的像素坐标（以左上角为原点）。 */
  bounds: EvidenceBounds;
  color?: string;
};

export type EvidenceViewKeyframe = {
  /** 该视口生效的起始帧（同一时钟）。 */
  startFrame: number;
  /** 从上一视口平滑过渡到当前视口的帧数，默认 18 帧。 */
  transitionFrames?: number;
  bounds: EvidenceBounds;
};

export type ValidateEvidenceFocusOptions = {
  /** 传入当前放大视口时，同时检查每个框是否完整落在视口内。 */
  view?: EvidenceBounds;
};

const VIEW_EASING = Easing.bezier(0.22, 1, 0.36, 1);

function isValidBounds(bounds: EvidenceBounds, maxW: number, maxH: number): boolean {
  const { x, y, width, height } = bounds;
  return (
    [x, y, width, height].every(Number.isFinite) &&
    x >= 0 &&
    y >= 0 &&
    width > 0 &&
    height > 0 &&
    x + width <= maxW &&
    y + height <= maxH
  );
}

function isInsideView(target: EvidenceBounds, view: EvidenceBounds): boolean {
  return (
    target.x >= view.x &&
    target.y >= view.y &&
    target.x + target.width <= view.x + view.width &&
    target.y + target.height <= view.y + view.height
  );
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpBounds(a: EvidenceBounds, b: EvidenceBounds, t: number): EvidenceBounds {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    width: lerp(a.width, b.width, t),
    height: lerp(a.height, b.height, t),
  };
}

export function validateEvidenceFocusCues(
  cues: readonly EvidenceFocusCue[],
  sourceWidth: number,
  sourceHeight: number,
  options?: ValidateEvidenceFocusOptions,
): void {
  let previousStartFrame = -Infinity;
  let previousEndFrame = 0;

  for (const { id, startFrame, endFrame, bounds } of cues) {
    if (!Number.isInteger(startFrame) || !Number.isInteger(endFrame) || startFrame < 0 || endFrame <= startFrame) {
      throw new Error(`Evidence focus "${id}" has an invalid frame range [${startFrame}, ${endFrame}).`);
    }
    if (startFrame < previousStartFrame) {
      throw new Error(`Evidence focus "${id}" is not sorted by startFrame (${startFrame} < ${previousStartFrame}).`);
    }
    if (startFrame < previousEndFrame) {
      throw new Error(`Evidence focus "${id}" overlaps with the previous cue (${startFrame} < ${previousEndFrame}).`);
    }
    if (!isValidBounds(bounds, sourceWidth, sourceHeight)) {
      throw new Error(`Evidence focus "${id}" is outside the ${sourceWidth}x${sourceHeight} source image.`);
    }
    if (options?.view && !isInsideView(bounds, options.view)) {
      throw new Error(`Evidence focus "${id}" exceeds the active view viewport.`);
    }
    previousStartFrame = startFrame;
    previousEndFrame = endFrame;
  }
}

function resolveAnimatedView(
  frame: number,
  fallbackView: EvidenceBounds,
  views?: readonly EvidenceViewKeyframe[],
): EvidenceBounds {
  if (!views || views.length === 0) {
    return fallbackView;
  }

  let activeIdx = 0;
  for (let i = 0; i < views.length; i++) {
    if (frame >= views[i].startFrame) {
      activeIdx = i;
    } else {
      break;
    }
  }

  const current = views[activeIdx];
  if (activeIdx === 0) {
    return current.bounds;
  }

  const prev = views[activeIdx - 1];
  const duration = Math.max(1, current.transitionFrames ?? 18);
  const t = interpolate(frame, [current.startFrame, current.startFrame + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: VIEW_EASING,
  });
  return lerpBounds(prev.bounds, current.bounds, t);
}

type EvidenceFocusProps = {
  src: string;
  sourceWidth: number;
  sourceHeight: number;
  maxWidth: number;
  maxHeight: number;
  frame: number;
  fps?: number;
  /** 静态放大视口（原图像素坐标），省略时显示整图。 */
  view?: EvidenceBounds;
  /** 多段平滑推拉视口，传入后覆盖静态 view，按时间点自动缓动缩放和平移。 */
  views?: readonly EvidenceViewKeyframe[];
  /** 同一时刻只高亮一个目标，按 startFrame 递增排列。 */
  cues: readonly EvidenceFocusCue[];
  style?: Pick<CSSProperties, 'borderRadius' | 'boxShadow'>;
};

export function EvidenceFocus({
  src,
  sourceWidth,
  sourceHeight,
  maxWidth,
  maxHeight,
  frame,
  fps = 30,
  view = { x: 0, y: 0, width: sourceWidth, height: sourceHeight },
  views,
  cues,
  style,
}: EvidenceFocusProps) {
  const activeView = resolveAnimatedView(frame, view, views);
  // 画面与叠加层共用同一缩放比例，确保任意输出尺寸下框线对齐。
  const scale = Math.min(maxWidth / activeView.width, maxHeight / activeView.height);
  const cue = cues.find(({ startFrame, endFrame }) => frame >= startFrame && frame < endFrame);
  const color = cue?.color ?? '#EC653D';

  // 弹簧微缩落框 + 柔和退场，避免 4 帧硬切闪烁。
  const enterSpring = cue
    ? spring({
        frame: Math.max(0, frame - cue.startFrame),
        fps,
        config: { damping: 22, stiffness: 240, mass: 0.85 },
      })
    : 0;
  const exitFade = cue
    ? interpolate(frame, [Math.max(cue.startFrame, cue.endFrame - 5), cue.endFrame], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const enterOpacity = cue
    ? interpolate(frame, [cue.startFrame, cue.startFrame + 5], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const boxOpacity = enterOpacity * exitFade;
  const boxScale = lerp(1.06, 1, enterSpring);
  // 按 scale 换算 viewBox 线宽，确保在 Skia/Kinetograph --strict 下始终为 3 px 视觉线宽。
  const strokeWidthInSource = 3 / Math.max(scale, 0.001);

  return (
    <div
      style={{
        ...style,
        position: 'relative',
        flex: 'none',
        width: activeView.width * scale,
        height: activeView.height * scale,
        overflow: 'hidden',
      }}
    >
      <Img
        src={src}
        style={{
          position: 'absolute',
          left: -activeView.x * scale,
          top: -activeView.y * scale,
          width: sourceWidth * scale,
          height: sourceHeight * scale,
          maxWidth: 'none',
        }}
      />
      {cue && boxOpacity > 0.005 && (
        <svg
          aria-hidden="true"
          data-focus-id={cue.id}
          viewBox={`${activeView.x} ${activeView.y} ${activeView.width} ${activeView.height}`}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          <g
            opacity={boxOpacity}
            transform={`translate(${cue.bounds.x + cue.bounds.width / 2} ${cue.bounds.y + cue.bounds.height / 2}) scale(${boxScale}) translate(${-(cue.bounds.x + cue.bounds.width / 2)} ${-(cue.bounds.y + cue.bounds.height / 2)})`}
          >
            <rect
              x={cue.bounds.x}
              y={cue.bounds.y}
              width={cue.bounds.width}
              height={cue.bounds.height}
              fill={color}
              fillOpacity={0.1}
              stroke={color}
              strokeWidth={strokeWidthInSource}
            />
          </g>
        </svg>
      )}
    </div>
  );
}
