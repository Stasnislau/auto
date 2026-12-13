import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { SegmentedControl } from '@/components/SegmentedControl';
import { Text } from '@/components/Text';
import { PartRow } from '@/features/parts-ui/PartRow';
import { usePartSheet } from '@/features/part-sheet/PartSheetProvider';
import { useGarage } from '@/state/GarageProvider';
import { space } from '@/theme/layout';

const OFFSETS = ['0', '5000', '20000'] as const;

/** Temporary (S12 deletes it): opens the part sheet before the Dashboard exists. */
export default function DevPart() {
  const sheet = usePartSheet();
  const { state, dispatch, garage, parts } = useGarage();

  return (
    <Screen scroll contentStyle={styles.content}>
      <Text variant="title">Dev: part sheet</Text>
      <SegmentedControl
        value={state.carId}
        segments={garage.cars.map((c) => ({ value: c.id, label: c.model }))}
        onChange={(carId) => dispatch({ type: 'selectCar', carId })}
        accessibilityLabel="Car"
      />
      <SegmentedControl
        value={String(state.mileageOffsetKm)}
        segments={OFFSETS.map((o) => ({ value: o, label: `+${Number(o) / 1000}k` }))}
        onChange={(o) => dispatch({ type: 'setMileageOffset', offsetKm: Number(o) })}
        accessibilityLabel="Forecast"
      />
      <Button label="Generic tips (no part)" variant="secondary" icon="message-circle" onPress={() => sheet.open()} />
      <View style={styles.list}>
        {parts.map((part) => (
          <PartRow
            key={part.installed.id}
            part={part}
            selected={part.installed.id === state.selectedPartId}
            onPress={sheet.open}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: space[4], paddingTop: space[4] },
  list: { gap: space[2] },
});
