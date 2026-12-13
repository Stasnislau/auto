import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { pl } from '@/copy/pl';
import type { PartState } from '@/domain/types';
import { stateScale } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { draw, ease } from '@/theme/motion';
import { METER_SEGMENTS, stateStyle } from '@/theme/stateStyle';
import { Text } from './Text';

const SEGMENT = { sm: { w: 3, h: 8 }, md: { w: 4, h: 10 } } as const;

export interface StatePillProps {
  state: PartState;
  size?: 'sm' | 'md';
  /** Wear ratio (1 = end of planned life). Sets the meter; without it the meter follows the state. */
  wear?: number;
  /** Grey tag behind the meter. Off by default; urgent is always the solid rust tag. */
  filled?: boolean;
}

function segmentsLeft(state: PartState, wear?: number) {
  if (wear === undefined || Number.isNaN(wear)) return stateStyle[state].segments;
  const left = Math.ceil((1 - Math.min(Math.max(wear, 0), 1)) * METER_SEGMENTS);
  const floor = state === 'replace' ? stateStyle.replace.segments : 0;
  return Math.min(Math.max(left, floor), METER_SEGMENTS);
}

interface SegmentProps {
  index: number;
  width: number;
  height: number;
  trackColor: string;
  fillColor: string | null;     // null: empty segment
}

/** One meter segment; a filled one grows from its base on mount, staggered by index. */
function Segment({ index, width, height, trackColor, fillColor }: SegmentProps) {
  const reduced = useReducedMotion();
  const grow = useSharedValue(reduced ? 1 : 0);

  useEffect(() => {
    if (reduced) {
      grow.value = 1;
      return;
    }
    grow.value = withDelay(index * draw.segmentStepMs, withTiming(1, { duration: draw.segmentMs, easing: ease }));
  }, [reduced, index, grow]);

  const style = useAnimatedStyle(() => ({ opacity: grow.value, transform: [{ scaleY: grow.value }] }));

  return (
    <View style={{ width, height, borderRadius: 1, backgroundColor: trackColor, overflow: 'hidden' }}>
      {fillColor ? <Animated.View style={[{ flex: 1, backgroundColor: fillColor, transformOrigin: 'bottom' }, style]} /> : null}
    </View>
  );
}

export function StatePill({ state, size = 'md', wear, filled = false }: StatePillProps) {
  const style = stateStyle[state];
  const label = pl.state[state];
  const left = segmentsLeft(state, wear);
  const seg = SEGMENT[size];
  const boxed = style.solid || filled;

  return (
    <View
      accessible
      accessibilityLabel={label}
      style={{
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[2],
        backgroundColor: style.solid ? style.marker : filled ? stateScale.tagSurface : 'transparent',
        borderRadius: radius.xs,
        paddingHorizontal: boxed ? (size === 'sm' ? space[2] : space[3]) : 0,
        paddingVertical: size === 'sm' ? space[1] / 2 : space[1],
      }}
    >
      {style.solid ? null : (
        <View style={{ flexDirection: 'row', gap: 2 }}>
          {Array.from({ length: METER_SEGMENTS }, (_, i) => (
            <Segment
              key={i}
              index={i}
              width={seg.w}
              height={seg.h}
              trackColor={stateScale.trackOnLight}
              fillColor={i < left ? style.marker : null}
            />
          ))}
        </View>
      )}
      <Text variant="label" numberOfLines={1} style={{ color: style.text }}>
        {label}
      </Text>
    </View>
  );
}
