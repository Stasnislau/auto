import { useEffect, useState } from 'react';
import { Pressable, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { haptics } from '@/lib/haptics';
import { colors } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { spring } from '@/theme/motion';
import { Text } from './Text';

export interface SegmentedControlProps<T extends string> {
  value: T;
  segments: { value: T; label: string }[];
  onChange: (value: T) => void;
  accessibilityLabel: string;
}

export function SegmentedControl<T extends string>({ value, segments, onChange, accessibilityLabel }: SegmentedControlProps<T>) {
  const reduced = useReducedMotion();
  const [trackWidth, setTrackWidth] = useState(0);
  const x = useSharedValue(0);
  const thumbWidth = useSharedValue(0);

  const index = Math.max(0, segments.findIndex((segment) => segment.value === value));
  const segmentWidth = segments.length > 0 ? Math.max(0, trackWidth - space[1] * 2) / segments.length : 0;

  useEffect(() => {
    if (segmentWidth === 0) return;
    const target = index * segmentWidth;
    const first = thumbWidth.value === 0;
    thumbWidth.value = segmentWidth;
    x.value = reduced || first ? target : withSpring(target, spring.layout);
  }, [index, segmentWidth, reduced, x, thumbWidth]);

  const thumbStyle = useAnimatedStyle(() => ({ width: thumbWidth.value, transform: [{ translateX: x.value }] }));

  const onTrackLayout = (event: LayoutChangeEvent) => setTrackWidth(event.nativeEvent.layout.width);

  const choose = (next: T) => {
    if (next === value) return;
    haptics.select();
    onChange(next);
  };

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      onLayout={onTrackLayout}
      style={{ flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.lg, padding: space[1] }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            top: space[1],
            bottom: space[1],
            left: space[1],
            backgroundColor: colors.surfaceRaised,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: colors.border,
          },
          thumbStyle,
        ]}
      />
      {segments.map((segment) => {
        const selected = segment.value === value;
        return (
          <Pressable
            key={segment.value}
            accessibilityRole="radio"
            accessibilityLabel={segment.label}
            accessibilityState={{ selected }}
            onPress={() => choose(segment.value)}
            style={{ flex: 1, minHeight: space[10], alignItems: 'center', justifyContent: 'center', paddingHorizontal: space[2] }}
          >
            <Text variant="label" tone={selected ? 'primary' : 'secondary'} numberOfLines={1}>
              {segment.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
