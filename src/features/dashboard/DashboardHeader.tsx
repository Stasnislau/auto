import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { pl } from '@/copy/pl';
import { carDisplayName } from '@/domain/carName';
import { usePartsDrawer } from '@/features/parts-drawer/PartsDrawerProvider';
import { useCarDrawer } from '@/features/car-drawer/CarDrawerProvider';
import { useGarage } from '@/state/GarageProvider';
import { space } from '@/theme/layout';

export function DashboardHeader() {
  const { car } = useGarage();
  const drawer = useCarDrawer();
  const partsDrawer = usePartsDrawer();
  const router = useRouter();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
      <Pressable style={{ flex: 1 }} onPress={drawer.open} accessibilityRole="button" accessibilityLabel={`${carDisplayName(car)}, ${pl.drawer.a11y}`}>
        <Text variant="heading" numberOfLines={1}>{carDisplayName(car)}</Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>{car.engineLabel}</Text>
      </Pressable>
      <IconButton icon="plus" onPress={drawer.openAdd} accessibilityLabel={pl.carAdd.fabA11y} />
      <IconButton icon="message-circle" onPress={() => router.push('/chat')} accessibilityLabel={pl.chat.openA11y} />
      <IconButton icon="tool" onPress={partsDrawer.open} accessibilityLabel={pl.dashboard.partsA11y} />
      <IconButton icon="settings" onPress={() => router.push('/inspect')} accessibilityLabel={pl.dashboard.inspectTitle} />
    </View>
  );
}
