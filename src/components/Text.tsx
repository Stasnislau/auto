import type { ReactNode } from 'react';
import { Text as RNText, type AccessibilityRole, type StyleProp, type TextStyle } from 'react-native';
import { colors } from '@/theme/colors';
import { type } from '@/theme/typography';

export type TextVariant = keyof typeof type;
export type TextTone = 'primary' | 'secondary' | 'muted' | 'onPrimary' | 'brand';

const toneColor: Record<TextTone, string> = {
  primary: colors.textPrimary,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  onPrimary: colors.textOnPrimary,
  brand: colors.brandPrimaryPressed,
};

export interface TextProps {
  variant: TextVariant;
  tone?: TextTone;
  children: ReactNode;
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
  accessibilityRole?: AccessibilityRole;
}

const tabular: TextStyle = { fontVariant: ['tabular-nums'] };

export function Text({ variant, tone = 'primary', children, numberOfLines, style, accessibilityRole }: TextProps) {
  return (
    <RNText
      numberOfLines={numberOfLines}
      accessibilityRole={accessibilityRole}
      style={[type[variant], { color: toneColor[tone] }, tabular, style]}
    >
      {children}
    </RNText>
  );
}
