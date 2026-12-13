import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { colors } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { focusRing, usePressScale } from './Card';
import { Text } from './Text';

const MIN_HEIGHT = 64;
const SELECTED_BAR = 3;

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Extra line between title and subtitle (e.g. a state pill), so trailing stays narrow. */
  meta?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  selected?: boolean;
  /** card: bordered 16 px tile (default). flat: no border, sits on the page, hairline divider under it when `divider`. */
  variant?: 'card' | 'flat';
  divider?: boolean;
  onPress?: () => void;
  accessibilityLabel: string;
}

export function ListRow({ title, subtitle, meta, leading, trailing, selected = false, variant = 'card', divider = false, onPress, accessibilityLabel }: ListRowProps) {
  const { scaleStyle, pressHandlers, hovered, focused } = usePressScale();

  const flat = variant === 'flat';
  const rowRadius = flat ? radius.lg : radius.xl;
  const highlight = selected ? colors.brandPrimaryTint : onPress && hovered ? colors.surface : null;

  const body = (
    <View
      style={[
        {
          minHeight: MIN_HEIGHT,
          flexDirection: 'row',
          alignItems: 'center',
          gap: space[3],
          paddingHorizontal: flat ? space[3] : space[4],
          paddingVertical: space[3],
          borderRadius: rowRadius,
          backgroundColor: highlight ?? (flat ? 'transparent' : colors.surfaceRaised),
          overflow: 'hidden',
        },
        flat
          ? { marginHorizontal: -space[3] }
          : { borderWidth: 1, borderColor: onPress && hovered ? colors.borderStrong : colors.border },
      ]}
    >
      {selected ? (
        <View
          style={{ position: 'absolute', left: 0, top: space[3], bottom: space[3], width: SELECTED_BAR, borderRadius: radius.xs, backgroundColor: colors.brandPrimary }}
        />
      ) : null}
      {leading}
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {title}
        </Text>
        {meta ? <View style={{ marginTop: space[1] }}>{meta}</View> : null}
        {subtitle ? (
          <Text variant="caption" tone="secondary" numberOfLines={2} style={{ marginTop: space[1] / 2 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing ? <View style={{ alignSelf: 'center' }}>{trailing}</View> : null}
    </View>
  );

  const dividerStyle = flat && divider ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border } : null;

  if (!onPress) {
    return (
      <View accessible accessibilityLabel={accessibilityLabel} style={dividerStyle}>
        {body}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={dividerStyle}
      {...pressHandlers}
    >
      <Animated.View style={[{ borderRadius: rowRadius }, focused && focusRing, scaleStyle]}>{body}</Animated.View>
    </Pressable>
  );
}
