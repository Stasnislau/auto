import { Easing, type WithSpringConfig } from 'react-native-reanimated';

export const spring = {
  sheetOpen: { mass: 1, stiffness: 250, damping: 24 },
  sheetClose: { mass: 1, stiffness: 225, damping: 30, overshootClamping: true },
  sheetSnapBack: { mass: 1, stiffness: 300, damping: 22 },
  press: { mass: 0.5, stiffness: 500, damping: 28 },
  layout: { mass: 1, stiffness: 260, damping: 26 },
} satisfies Record<string, WithSpringConfig>;

export const ease = Easing.bezier(0.22, 1, 0.36, 1);

export const sheetTuning = {
  dismissDistance: 0.3, dismissVelocity: 900, upwardFlickCancel: -500, projectionSeconds: 0.18,
  projectedDismiss: 0.5, rubberBand: 0.12, thresholdHysteresis: 16, backdropMax: 0.55, overbleed: 48,
  reducedFadeMs: 150, depthScale: 0.94,
} as const;

export const stagger = {
  sheetBase: 140, sheetStep: 65, listBase: 80, listStep: 55, durationMs: 420, distance: 18,
} as const;

export const draw = {
  gaugeMs: 900, barMs: 420, barStepMs: 50, segmentStepMs: 90, segmentMs: 260, loaderCycleMs: 1600,
  loaderFadeMs: 240, loaderDelayMs: 400, handoffMs: 320,
} as const;
