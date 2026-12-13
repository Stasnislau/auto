import { useEffect, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming,
} from 'react-native-reanimated';
import { ease, stagger } from '@/theme/motion';

export interface AppearProps {
  index: number;
  children: ReactNode;
  baseDelay?: number;
  stepDelay?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
}

/** Entrance: opacity 0->1 and translateY distance->0, delayed by base + index * step. Plays on mount. */
export function Appear({
  index, children, baseDelay = stagger.sheetBase, stepDelay = stagger.sheetStep, distance = stagger.distance, style,
}: AppearProps) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = reduced
      ? 1
      : withDelay(baseDelay + index * stepDelay, withTiming(1, { duration: stagger.durationMs, easing: ease }));
  }, [reduced, baseDelay, stepDelay, index, progress]);

  const animated = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * distance }],
  }));

  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
