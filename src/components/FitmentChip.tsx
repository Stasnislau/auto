import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { pl } from '@/copy/pl';
import { colors } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { Text } from './Text';

const ICON_SIZE = 14;

export interface FitmentChipProps {
  /** Green tinted pill. Off by default: a check and green text read as a quiet status line. */
  filled?: boolean;
  /** Let the label wrap onto a second line instead of being cut off in a narrow container. */
  wrap?: boolean;
}

/** "Pasuje do Twojego auta": the part fits the driver's car. */
export function FitmentChip({ filled = false, wrap = false }: FitmentChipProps) {
  return (
    <View
      accessible
      accessibilityLabel={pl.dashboard.fitment}
      style={{
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[1],
        backgroundColor: filled ? colors.successTint : 'transparent',
        borderRadius: radius.pill,
        paddingHorizontal: filled ? space[3] : 0,
        paddingVertical: space[1],
      }}
    >
      <Feather name="check" size={ICON_SIZE} color={colors.successText} />
      <Text variant="label" numberOfLines={wrap ? undefined : 1} style={wrap ? { color: colors.successText, flexShrink: 1 } : { color: colors.successText }}>
        {pl.dashboard.fitment}
      </Text>
    </View>
  );
}
