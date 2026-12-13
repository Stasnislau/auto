import { useEffect, useState } from 'react';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pl } from '@/copy/pl';
import { haptics, type HapticKind } from '@/lib/haptics';
import { colors } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { Text } from './Text';

const FADE_IN_MS = 120;
const HOLD_MS = 700;
const FADE_OUT_MS = 200;

const enabled = __DEV__ || process.env.EXPO_PUBLIC_SHOW_HAPTICS === '1';

/** Dev display of every haptic the wrapper fires. Mounted once in app/_layout.tsx. */
export function HapticIndicator() {
  const [kind, setKind] = useState<HapticKind | null>(null);
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (!enabled) return undefined;
    return haptics.subscribe((fired) => {
      setKind(fired);
      opacity.value = withSequence(
        withTiming(1, { duration: reduced ? 0 : FADE_IN_MS }),
        withDelay(HOLD_MS, withTiming(0, { duration: reduced ? 0 : FADE_OUT_MS })),
      );
    });
  }, [opacity, reduced]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  if (!enabled || kind === null) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: insets.top + space[2],
          alignSelf: 'center',
          backgroundColor: colors.brandSecondary,
          borderRadius: radius.pill,
          paddingHorizontal: space[3],
          paddingVertical: space[1],
        },
        style,
      ]}
    >
      <Text variant="caption" tone="onPrimary">
        {pl.haptics[kind]}
      </Text>
    </Animated.View>
  );
}
