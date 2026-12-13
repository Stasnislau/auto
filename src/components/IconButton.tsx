import { Pressable } from 'react-native';
import Animated from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { colors, palette } from '@/theme/colors';
import type { FeatherName } from '@/theme/icons';
import { elevation, radius } from '@/theme/layout';
import { focusRing, usePressScale } from './Card';

const HIT_TARGET = 48;
const ICON_RATIO = 0.5;

export interface IconButtonProps {
  icon: FeatherName;
  onPress: () => void;
  accessibilityLabel: string;
  size?: 32 | 40 | 44 | 56;
  variant?: 'neutral' | 'primary';
  disabled?: boolean;
  /** Raised with a shadow, for a button that floats over the screen. */
  floating?: boolean;
}

export function IconButton({ icon, onPress, accessibilityLabel, size = 44, variant = 'neutral', disabled = false, floating = false }: IconButtonProps) {
  const { scaleStyle, pressHandlers, hovered, focused } = usePressScale(disabled);
  const primary = variant === 'primary';
  const slop = Math.max(0, (HIT_TARGET - size) / 2);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={slop}
      onPress={onPress}
      {...pressHandlers}
    >
      {({ pressed }) => (
        <Animated.View
          style={[
            {
              width: size,
              height: size,
              borderRadius: radius.pill,
              backgroundColor: disabled
                ? palette.grey[100]
                : primary
                  ? pressed ? colors.brandPrimaryPressed : hovered ? colors.brandPrimaryHover : colors.brandPrimary
                  : pressed ? palette.grey[300] : hovered ? colors.border : colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            },
            floating && elevation.lg,
            focused && focusRing,
            scaleStyle,
          ]}
        >
          <Feather name={icon} size={size * ICON_RATIO} color={disabled ? palette.grey[500] : primary ? colors.textOnPrimary : colors.textPrimary} />
        </Animated.View>
      )}
    </Pressable>
  );
}
