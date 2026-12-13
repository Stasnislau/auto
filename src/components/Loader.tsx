import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  Easing, FadeIn, FadeOut, Extrapolation, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { pl } from '@/copy/pl';
import { stateScale } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { draw } from '@/theme/motion';
import { METER_SEGMENTS, stateStyle } from '@/theme/stateStyle';
import { Text } from './Text';

const WORDMARK = require('../../assets/images/splash-icon.png');
const WORDMARK_WIDTH = 220;      // same width and asset as the native splash, so the hand-off does not jump
const WORDMARK_RATIO = 320 / 1024;

const SEGMENT_WIDTH = 14;
const SEGMENT_HEIGHT = 36;
const STATIC_FILLED = 2;

interface SegmentProps {
  index: number;
  sweep: SharedValue<number>;
  filled: boolean;       // reduced-motion static state
  animated: boolean;
}

function Segment({ index, sweep, filled, animated }: SegmentProps) {
  const fillStyle = useAnimatedStyle(() => {
    const t = sweep.value;
    const rise = interpolate(t, [index, index + 1], [0, 1], Extrapolation.CLAMP);
    const fall = interpolate(t, [METER_SEGMENTS, METER_SEGMENTS + 1], [1, 0], Extrapolation.CLAMP);
    return { opacity: rise * fall, transform: [{ scaleY: 0.4 + 0.6 * rise }] };
  });
  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fill, animated ? fillStyle : { opacity: filled ? 1 : 0 }]} />
    </View>
  );
}

export interface LoaderProps {
  /** Caption under the meter (3D frame). */
  label?: string;
  /** Show nothing until this many ms have passed, so a fast load never flashes the loader. */
  delayMs?: number;
  /** App-start variant: the brand wordmark (same image as the native splash) above the meter. */
  wordmark?: boolean;
}

/** Branded loading state: the orange wear meter fills segment by segment, then clears. Fades in and out; static half-full meter under reduced motion. */
export function Loader({ label, delayMs = 0, wordmark = false }: LoaderProps) {
  const reduced = useReducedMotion();
  const sweep = useSharedValue(0);
  const [shown, setShown] = useState(delayMs === 0);

  useEffect(() => {
    if (delayMs === 0) return;
    const id = setTimeout(() => setShown(true), delayMs);
    return () => clearTimeout(id);
  }, [delayMs]);

  useEffect(() => {
    if (reduced || !shown) return;
    sweep.value = 0;
    sweep.value = withRepeat(
      withTiming(METER_SEGMENTS + 1, { duration: draw.loaderCycleMs, easing: Easing.linear }),
      -1,
      false,
    );
    return () => {
      sweep.value = 0;
    };
  }, [reduced, shown, sweep]);

  if (!shown) return null;

  return (
    <Animated.View
      style={styles.center}
      pointerEvents="none"
      entering={reduced ? undefined : FadeIn.duration(draw.loaderFadeMs)}
      exiting={reduced ? undefined : FadeOut.duration(draw.loaderFadeMs)}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={pl.loading}
    >
      {wordmark && (
        <Image source={WORDMARK} style={styles.wordmark} resizeMode="contain" accessibilityElementsHidden />
      )}
      <View style={wordmark ? styles.meterBelow : styles.meterStack}>
        <View style={styles.meter}>
          {Array.from({ length: METER_SEGMENTS }, (_, i) => (
            <Segment key={i} index={i} sweep={sweep} animated={!reduced} filled={i < STATIC_FILLED} />
          ))}
        </View>
        {label ? <Text variant="caption" tone="muted">{label}</Text> : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  meterStack: { alignItems: 'center', gap: space[3] },
  meterBelow: { position: 'absolute', top: '50%', marginTop: space[12], alignItems: 'center', gap: space[3] },
  wordmark: { width: WORDMARK_WIDTH, height: WORDMARK_WIDTH * WORDMARK_RATIO },
  meter: { flexDirection: 'row', gap: space[1] },
  track: {
    width: SEGMENT_WIDTH, height: SEGMENT_HEIGHT, borderRadius: radius.xs, overflow: 'hidden',
    backgroundColor: stateScale.trackOnLight,
  },
  fill: { flex: 1, backgroundColor: stateStyle.dueSoon.marker, transformOrigin: 'bottom' },
});
