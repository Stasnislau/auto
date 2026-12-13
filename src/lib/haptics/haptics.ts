import { Platform } from 'react-native';
import * as Expo from 'expo-haptics';

export type HapticKind = 'tap' | 'select' | 'open' | 'close' | 'threshold' | 'snapBack' | 'success' | 'warning';

const ios: Record<HapticKind, () => Promise<void>> = {
  tap: () => Expo.impactAsync(Expo.ImpactFeedbackStyle.Light),
  select: () => Expo.selectionAsync(),
  open: () => Expo.impactAsync(Expo.ImpactFeedbackStyle.Medium),
  close: () => Expo.impactAsync(Expo.ImpactFeedbackStyle.Light),
  threshold: () => Expo.selectionAsync(),
  snapBack: () => Expo.impactAsync(Expo.ImpactFeedbackStyle.Soft),
  success: () => Expo.notificationAsync(Expo.NotificationFeedbackType.Success),
  warning: () => Expo.notificationAsync(Expo.NotificationFeedbackType.Warning),
};

const android: Record<HapticKind, Expo.AndroidHaptics> = {
  tap: Expo.AndroidHaptics.Virtual_Key,
  select: Expo.AndroidHaptics.Segment_Tick,
  open: Expo.AndroidHaptics.Gesture_Start,
  close: Expo.AndroidHaptics.Gesture_End,
  threshold: Expo.AndroidHaptics.Segment_Tick,
  snapBack: Expo.AndroidHaptics.Clock_Tick,
  success: Expo.AndroidHaptics.Confirm,
  warning: Expo.AndroidHaptics.Reject,
};

const THROTTLE_MS = 40;
let last = 0;
const listeners = new Set<(kind: HapticKind) => void>();

async function fire(kind: HapticKind): Promise<void> {
  const now = Date.now();
  if (now - last < THROTTLE_MS) return;
  last = now;
  listeners.forEach((listener) => {
    try {
      listener(kind);
    } catch (error) {
      if (__DEV__) console.warn('[haptics] subscriber threw for', kind, error);
    }
  });
  try {
    if (Platform.OS === 'android') {
      await Expo.performAndroidHapticsAsync(android[kind]);
    } else {
      await ios[kind]();
    }
  } catch (error) {
    if (__DEV__) console.warn('[haptics] constant failed, falling back for', kind, error);
    try {
      await Expo.impactAsync(Expo.ImpactFeedbackStyle.Light);
    } catch (fallbackError) {
      if (__DEV__) console.warn('[haptics] fallback failed for', kind, fallbackError);
    }
  }
}

/** Module-level stable functions: safe to pass to scheduleOnRN from worklets. */
export const haptics = {
  tap: () => fire('tap'),
  select: () => fire('select'),
  open: () => fire('open'),
  close: () => fire('close'),
  threshold: () => fire('threshold'),
  snapBack: () => fire('snapBack'),
  success: () => fire('success'),
  warning: () => fire('warning'),
  subscribe: (listener: (kind: HapticKind) => void): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
