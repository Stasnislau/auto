import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedProps, useAnimatedReaction, useReducedMotion, useSharedValue, withDelay, withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Circle, Line } from 'react-native-svg';
import type { PartState } from '@/domain/types';
import { pctOf } from '@/domain/wear';
import { formatPct } from '@/copy/pl';
import { haptics } from '@/lib/haptics';
import { chart } from '@/theme/colors';
import { stateStyle } from '@/theme/stateStyle';
import { draw, ease } from '@/theme/motion';
import { Text } from './Text';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const LARGE_FROM = 100;          // from this size on: thicker ring, big number
const LARGE_NUMBER_RATIO = 0.25; // number font size relative to the ring, so 3-digit values stay inside it
const CELEBRATE: readonly PartState[] = ['new', 'ok'];

export interface WearGaugeProps {
  ratio: number;
  state: PartState;
  size: number;
  delayMs?: number;
  celebrateOnDraw?: boolean;   // success haptic after the draw for ok/new; set only when the gauge appears because the user opened a sheet
  accessibilityLabel: string;
}

/** One wear ratio as a ring. The fill is capped at 100%, the number shows the real value. */
export function WearGauge({ ratio, state, size, delayMs = 0, celebrateOnDraw = false, accessibilityLabel }: WearGaugeProps) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(0);
  const large = size >= LARGE_FROM;
  const stroke = large ? 10 : 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const fill = Math.min(Math.max(ratio, 0), 1);
  const celebrate = celebrateOnDraw && CELEBRATE.includes(state);
  const [shownPct, setShownPct] = useState(reduced ? pctOf(ratio) : 0);

  useEffect(() => {
    if (reduced) {
      progress.value = 1;
      return;
    }
    progress.value = 0;
    progress.value = withDelay(delayMs, withTiming(1, { duration: draw.gaugeMs, easing: ease }, (finished) => {
      if (finished && celebrate) scheduleOnRN(haptics.success);
    }));
  }, [reduced, delayMs, celebrate, progress]);

  useAnimatedReaction(
    () => pctOf(ratio * progress.value),
    (pct, prev) => {
      if (pct !== prev) scheduleOnRN(setShownPct, pct);
    },
    [ratio],
  );

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - fill * progress.value),
  }));

  const center = size / 2;
  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
    >
      <Svg width={size} height={size}>
        <Circle cx={center} cy={center} r={radius} stroke={chart.gaugeTrackVisible} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={center}
          cy={center}
          r={radius}
          stroke={stateStyle[state].marker}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          fill="none"
          rotation={-90}
          origin={`${center}, ${center}`}
          animatedProps={animatedProps}
        />
        {ratio > 1 ? (
          <Line                                   // over 100%: the ring is full, a tick at the start marks the overshoot
            x1={center}
            x2={center}
            y1={center - radius - stroke / 2 - 2}
            y2={center - radius + stroke / 2 + 2}
            stroke={chart.gaugeNeedle}
            strokeWidth={3}
            strokeLinecap="round"
          />
        ) : null}
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Text
          variant={large ? 'number' : 'bodyStrong'}
          numberOfLines={1}
          style={large ? { fontSize: Math.round(size * LARGE_NUMBER_RATIO), lineHeight: Math.round(size * LARGE_NUMBER_RATIO) + 4 } : undefined}
        >
          {formatPct(shownPct / 100)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
