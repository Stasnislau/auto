import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from '@/components/IconButton';
import { pl } from '@/copy/pl';
import { space } from '@/theme/layout';
import { useCarDrawer } from './CarDrawerProvider';

/** Floating "+" bottom-right; opens the "Dodaj auto" drawer. */
export function AddCarFab() {
  const { openAdd } = useCarDrawer();
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[styles.anchor, { right: space[4], bottom: insets.bottom + space[4] }]}>
      <IconButton icon="plus" variant="primary" size={56} floating onPress={openAdd} accessibilityLabel={pl.carAdd.fabA11y} />
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute' },
});
