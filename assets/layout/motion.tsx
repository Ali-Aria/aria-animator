import React from 'react';
import { Easing, interpolate, spring } from 'remotion';

/** 常用三次贝塞尔缓动，替代默认 linear 位移。 */
export const EASE_SWISS = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_SNAP = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_SHUTTER = Easing.bezier(0.76, 0, 0.24, 1);
export const EASE_EXPO_IN_OUT = Easing.bezier(0.83, 0, 0.17, 1);
export const EASE_EXIT = Easing.bezier(0.64, 0, 0.78, 0);

/** 常用弹簧参数：短促落位、常规结构入场、落版缓停。 */
export const SPRING_CRISP = {
  damping: 22,
  stiffness: 220,
  mass: 0.9,
} as const;

export const SPRING_ARCHITECTURAL = {
  damping: 26,
  stiffness: 150,
  mass: 1.0,
} as const;

export const SPRING_SETTLE = {
  damping: 30,
  stiffness: 110,
  mass: 1.1,
} as const;

export type SpringConfig = {
  damping: number;
  stiffness: number;
  mass?: number;
};

export function clampedInterpolate(
  value: number,
  inputRange: readonly [number, number],
  outputRange: readonly [number, number],
  easing?: (t: number) => number,
): number {
  return interpolate(value, [inputRange[0], inputRange[1]], [outputRange[0], outputRange[1]], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
}

export function springProgress(
  frame: number,
  delay: number,
  fps = 30,
  config: SpringConfig = SPRING_ARCHITECTURAL,
): number {
  return spring({
    frame: Math.max(0, frame - delay),
    fps,
    config,
  });
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

type MaskedRevealProps = {
  /** 0 到 1 的进度值，推荐来自 springProgress 或 clampedInterpolate。 */
  progress: number;
  direction?: 'up' | 'down' | 'left';
  distance?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/** 基线遮罩文字入场组件，避免生硬的全局淡入淡出。 */
export const MaskedReveal: React.FC<MaskedRevealProps> = ({
  progress,
  direction = 'up',
  distance = 96,
  style,
  children,
}) => {
  const clamped = Math.max(0, Math.min(1.15, progress));
  const offset = (1 - clamped) * distance;
  let transform = `translateY(${offset}px)`;
  if (direction === 'down') {
    transform = `translateY(${-offset}px)`;
  } else if (direction === 'left') {
    transform = `translateX(${offset}px)`;
  }

  return (
    <div
      style={{
        overflow: 'hidden',
        display: 'inline-block',
        verticalAlign: 'top',
        ...style,
      }}
    >
      <div style={{ transform }}>{children}</div>
    </div>
  );
};
