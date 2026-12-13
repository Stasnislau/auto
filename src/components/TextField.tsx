import { useState } from 'react';
import { TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { colors } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { fontFamily } from '@/theme/typography';
import { Text } from './Text';

const FIELD_HEIGHT = 56;
const BORDER = 1;
const BORDER_FOCUSED = 2;
const FONT_SIZE = 16;

export interface TextFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  placeholder?: string;
}

export function TextField({ label, value, onChangeText, error, keyboardType, placeholder }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.brandPrimary : colors.borderStrong;

  return (
    <View style={{ gap: space[1] }}>
      <Text variant="label" tone="secondary">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={label}
        autoCorrect={false}
        autoCapitalize="none"
        style={{
          height: FIELD_HEIGHT,
          paddingHorizontal: space[4],
          borderRadius: radius.sm,
          borderWidth: focused || error ? BORDER_FOCUSED : BORDER,
          borderColor,
          backgroundColor: colors.surfaceRaised,
          color: colors.textPrimary,
          fontFamily: fontFamily.regular,
          fontSize: FONT_SIZE,
        }}
      />
      {error ? (
        <Text variant="caption" style={{ color: colors.dangerText }} accessibilityRole="alert">{error}</Text>
      ) : null}
    </View>
  );
}
