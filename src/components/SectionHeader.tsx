import { Pressable, View } from 'react-native';
import { haptics } from '@/lib/haptics';
import { space } from '@/theme/layout';
import { Text } from './Text';

const HIT_TARGET = 48;
const LINE = 24;

export interface SectionHeaderProps {
  title: string;
  action?: { label: string; onPress: () => void; tone?: 'brand' | 'neutral' };
}

export function SectionHeader({ title, action }: SectionHeaderProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] }}>
      <View style={{ flex: 1 }}>
        <Text variant="heading" accessibilityRole="header" numberOfLines={2}>
          {title}
        </Text>
      </View>
      {action ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={action.label}
          hitSlop={(HIT_TARGET - LINE) / 2}
          onPressIn={() => {
            haptics.tap();
          }}
          onPress={action.onPress}
        >
          {({ pressed }) => (
            <Text variant="label" tone={action.tone === 'neutral' ? 'secondary' : 'brand'} style={{ opacity: pressed ? 0.6 : 1 }}>
              {action.label}
            </Text>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}
