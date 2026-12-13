import { Pressable } from 'react-native';
import Animated from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { colors, palette } from '@/theme/colors';
import type { FeatherName } from '@/theme/icons';
import { radius, space } from '@/theme/layout';
import { focusRing, usePressScale } from './Card';
import { Text } from './Text';

const HEIGHT = { md: 48, sm: 40 } as const;
const ICON_SIZE = 20;
const BORDER = 1;

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  size?: 'md' | 'sm';
  icon?: FeatherName;
  accessibilityHint?: string;
  disabled?: boolean;
}

export function Button({ label, onPress, variant = 'primary', size = 'md', icon, accessibilityHint, disabled = false }: ButtonProps) {
  const { scaleStyle, pressHandlers, hovered, focused } = usePressScale(disabled);
  const primary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      {...pressHandlers}
    >
      {({ pressed }) => {
        const fill = disabled
          ? palette.grey[100]
          : primary
            ? pressed ? colors.brandPrimaryPressed : hovered ? colors.brandPrimaryHover : colors.brandPrimary
            : pressed ? palette.orange[100] : hovered ? colors.brandPrimaryTint : 'transparent';
        const content = disabled ? palette.grey[500] : primary ? colors.textOnPrimary : colors.brandPrimaryPressed;
        return (
          <Animated.View
            style={[
              {
                minHeight: HEIGHT[size],
                paddingHorizontal: size === 'sm' ? space[4] : space[5],
                borderRadius: radius.sm,
                backgroundColor: fill,
                borderWidth: primary || disabled ? 0 : BORDER,
                borderColor: colors.brandPrimary,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: space[2],
              },
              focused && focusRing,
              scaleStyle,
            ]}
          >
            {icon ? <Feather name={icon} size={ICON_SIZE} color={content} /> : null}
            <Text variant={size === 'sm' ? 'label' : 'bodyStrong'} style={{ color: content }} numberOfLines={1}>
              {label}
            </Text>
          </Animated.View>
        );
      }}
    </Pressable>
  );
}
