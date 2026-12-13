import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { haptics } from '@/lib/haptics';
import { colors } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { spring } from '@/theme/motion';

const PRESSED_SCALE = 0.97;

const RING_WIDTH = 2;
const RING_OFFSET = 2;

/** Keyboard focus ring (outline, so it never shifts layout). Spread on the element that is visually the control. */
export const focusRing = {
  outlineWidth: RING_WIDTH,
  outlineOffset: RING_OFFSET,
  outlineStyle: 'solid',
  outlineColor: colors.brandPrimary,
} as const;

/** Shared interaction feedback for every pressable kit component: spring scale + `tap` haptic on press-in, plus hover (mouse/pointer) and focus (keyboard) state. */
export function usePressScale(disabled = false) {
  const scale = useSharedValue(1);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduced = useReducedMotion();
  const scaleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const pressHandlers = {
    onPointerEnter: () => setHovered(true),
    onPointerLeave: () => setHovered(false),
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    onPressIn: (_event: GestureResponderEvent) => {
      if (disabled) return;
      haptics.tap();
      if (!reduced) scale.value = withSpring(PRESSED_SCALE, spring.press);
    },
    onPressOut: (_event: GestureResponderEvent) => {
      if (!reduced) scale.value = withSpring(1, spring.press);
    },
  };

  return { scaleStyle, pressHandlers, hovered: hovered && !disabled, focused };
}

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  padding?: keyof typeof space;
  /** outlined: white, 1 px border (default). flat: grey fill, no border, for the one block that should sit on the page. plain: no surface, just padding and radius for press feedback. */
  variant?: 'outlined' | 'flat' | 'plain';
}

const surfaces = {
  outlined: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderWidth: 1, borderRadius: radius.xl },
  flat: { backgroundColor: colors.surface, borderRadius: radius.xl },
  plain: { borderRadius: radius.xl },
} as const;

export function Card({ children, onPress, accessibilityLabel, style, padding = 4, variant = 'outlined' }: CardProps) {
  const { scaleStyle, pressHandlers, hovered, focused } = usePressScale();
  const content = [surfaces[variant], { padding: space[padding] }, style];

  if (!onPress) return <View style={content}>{children}</View>;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} {...pressHandlers}>
      <Animated.View style={[content, hovered && variant === 'outlined' && styles.hovered, focused && focusRing, scaleStyle]}>{children}</Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hovered: { borderColor: colors.borderStrong },
});
