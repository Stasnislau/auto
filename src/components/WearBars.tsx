import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming,
} from 'react-native-reanimated';
import type { PartState } from '@/domain/types';
import { chart, colors, palette } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { draw, ease } from '@/theme/motion';
import { stateStyle } from '@/theme/stateStyle';
import { Text } from './Text';

const DEFAULT_HEIGHT = 120;
const HEADROOM = 1.1;       // empty space above the tallest bar or the 100% line, as a share of it
const LABEL_W = 56;         // labels may be wider than their column; they overflow evenly to both sides
const LABEL_PX = 18;        // room above the plot for the value label of the tallest bar
const MIN_BAR_PX = 2;
const MAX_BAR_WIDTH = 40;

export interface WearBarPoint {
  label: string;
  ratio: number;
  state: PartState;
  valueLabel?: string;   // printed above the bar ('55%')
  emphasis?: boolean;    // "now": its own state colour even when ok, bold labels
}

export interface WearBarsProps {
  points: WearBarPoint[];
  delayMs?: number;
  height?: number;
  markerLabel: string;
  annotation?: string;   // one line above the plot, left of the marker legend ('wymiana za ~4 000 km')
  accessibilityLabel: string;
}

interface BarProps {
  barHeight: number;
  color: string;
  valueLabel?: string;
  emphasis: boolean;
  delay: number;
}

/** Bars of states that need no action stay neutral grey, except the "now" bar. */
function barColor({ state, emphasis }: WearBarPoint): string {
  const quiet = state === 'new' || state === 'ok';
  return quiet && !emphasis ? palette.grey[300] : stateStyle[state].marker;
}

function Bar({ barHeight, color, valueLabel, emphasis, delay }: BarProps) {
  const reduced = useReducedMotion();
  const grow = useSharedValue(0);

  useEffect(() => {
    if (reduced) {
      grow.value = 1;
      return;
    }
    grow.value = 0;
    grow.value = withDelay(delay, withTiming(1, { duration: draw.barMs, easing: ease }));
  }, [reduced, delay, grow]);

  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: grow.value }] }));
  const labelStyle = useAnimatedStyle(() => ({ opacity: grow.value }));

  return (
    <>
      {valueLabel ? (
        <Animated.View style={[styles.labelBox, labelStyle]}>
          <Text variant={emphasis ? 'label' : 'caption'} numberOfLines={1} style={styles.valueLabel}>{valueLabel}</Text>
        </Animated.View>
      ) : null}
      <Animated.View style={[styles.bar, { height: barHeight, backgroundColor: color }, style]} />
    </>
  );
}

/** Wear series as bars; the scale runs 0 to max(100%, tallest bar) plus headroom, and the marker line sits at ratio 1 (replacement point). */
export function WearBars({
  points, delayMs = 0, height = DEFAULT_HEIGHT, markerLabel, annotation, accessibilityLabel,
}: WearBarsProps) {
  const top = Math.max(1, ...points.map((p) => p.ratio)) * HEADROOM;
  const markerBottom = (1 / top) * height;

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <View style={styles.legend}>
        {annotation ? <Text variant="label" numberOfLines={1} style={styles.annotation}>{annotation}</Text> : <View style={styles.annotation} />}
        <View style={styles.legendSwatch} />
        <Text variant="caption" tone="muted" numberOfLines={1}>{markerLabel}</Text>
      </View>
      <View style={{ height: height + LABEL_PX, paddingTop: LABEL_PX }}>
        <View style={[styles.marker, { bottom: markerBottom }]} />
        <View style={styles.plot}>
          {points.map((p, i) => (
            <View key={p.label} style={styles.column}>
              <Bar
                color={barColor(p)}
                valueLabel={p.valueLabel}
                emphasis={p.emphasis === true}
                barHeight={Math.max((Math.max(p.ratio, 0) / top) * height, MIN_BAR_PX)}
                delay={delayMs + i * draw.barStepMs}
              />
            </View>
          ))}
        </View>
      </View>
      <View style={styles.baseline} />
      <View style={styles.labels}>
        {points.map((p) => (
          <View key={p.label} style={styles.column}>
            <View style={styles.labelBox}>
              <Text variant={p.emphasis ? 'label' : 'caption'} tone={p.emphasis ? 'primary' : 'muted'} numberOfLines={1}>{p.label}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { position: 'absolute', left: 0, right: 0, bottom: 0, top: LABEL_PX, flexDirection: 'row', alignItems: 'flex-end', gap: space[2] },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: {
    width: '100%', maxWidth: MAX_BAR_WIDTH, transformOrigin: 'bottom',
    borderTopLeftRadius: radius.xs, borderTopRightRadius: radius.xs,
  },
  marker: {
    position: 'absolute', left: 0, right: 0, height: 1,
    backgroundColor: colors.brandSecondary,
  },
  annotation: { flex: 1 },
  valueLabel: { backgroundColor: colors.background, paddingHorizontal: space[1] },   // opaque: hides the marker line behind it
  labelBox: { width: LABEL_W, alignItems: 'center' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: space[1], marginBottom: space[1] },
  legendSwatch: { width: space[4], height: 1, backgroundColor: colors.brandSecondary },
  baseline: { height: StyleSheet.hairlineWidth, backgroundColor: chart.gridLine },
  labels: { flexDirection: 'row', gap: space[2], marginTop: space[1] },
});
