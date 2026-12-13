import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { SegmentedControl } from '@/components/SegmentedControl';
import { Text } from '@/components/Text';
import { pl } from '@/copy/pl';
import { carDisplayName } from '@/domain/carName';
import type { PartZone } from '@/domain/types';
import { nextPartInZone } from '@/domain/zones';
import { CarView3D } from '@/features/car3d/CarView3D';
import { usePartSheet } from '@/features/part-sheet/PartSheetProvider';
import { PartRow } from '@/features/parts-ui/PartRow';
import { haptics } from '@/lib/haptics';
import { useGarage } from '@/state/GarageProvider';
import type { InspectMode } from '@/state/garageReducer';
import { space } from '@/theme/layout';
import { PartsList } from './PartsList';

const MODE_SEGMENTS: { value: InspectMode; label: string }[] = [
  { value: '3d', label: pl.inspect.modes['3d'] },
  { value: 'list', label: pl.inspect.modes.list },
];

export interface InspectScreenProps {
  onBack: () => void;
}

export function InspectScreen({ onBack }: InspectScreenProps) {
  const { state, dispatch, car, parts, zones } = useGarage();
  const sheet = usePartSheet();
  const [retryCount, setRetryCount] = useState(0);

  const selected = parts.find((part) => part.installed.id === state.selectedPartId) ?? null;

  const onGlError = useCallback(
    (error: Error) => {
      console.error('3D view failed', error);
      dispatch({ type: 'glFailed' });
    },
    [dispatch],
  );

  const onModeChange = (mode: InspectMode) => {
    if (mode === '3d' && state.glFailed) {
      setRetryCount((count) => count + 1);
      dispatch({ type: 'retryGl' });
      return;
    }
    dispatch({ type: 'setInspectMode', mode });
  };

  const onZonePress = (zone: PartZone) => {
    const part = nextPartInZone(parts, zone, state.selectedPartId);
    if (!part) return;
    haptics.select();
    sheet.open(part.installed.id);
  };

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2] }}>
        <IconButton icon="arrow-left" onPress={onBack} accessibilityLabel={pl.inspect.back} />
        <View style={{ flex: 1 }}>
          <Text variant="title" numberOfLines={1} accessibilityRole="header">{pl.inspect.title}</Text>
          <Text variant="caption" tone="secondary" numberOfLines={1}>{carDisplayName(car)}</Text>
        </View>
      </View>
      <View style={{ marginBottom: space[3] }}>
        <SegmentedControl
          value={state.inspectMode}
          segments={MODE_SEGMENTS}
          onChange={onModeChange}
          accessibilityLabel={pl.inspect.modeA11y}
        />
      </View>
      {state.glFailed ? (
        <View style={{ marginBottom: space[3] }}>
          <Card>
            <Text variant="body">{pl.inspect.glFailed}</Text>
          </Card>
        </View>
      ) : null}
      {state.inspectMode === 'list' ? (
        <PartsList parts={parts} selectedPartId={state.selectedPartId} onPress={sheet.open} />
      ) : (
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            <CarView3D
              key={retryCount}
              bodyType={car.bodyType}
              zones={zones}
              selectedZone={selected?.type.zone ?? null}
              onZonePress={onZonePress}
              onOpenDetails={selected ? () => sheet.open(selected.installed.id) : undefined}
              onBackgroundPress={() => dispatch({ type: 'selectPart', partId: null })}
              onGlError={onGlError}
              accessibilityLabel={pl.inspect.canvasA11y}
            />
          </View>
          <View style={{ height: space[16], marginTop: space[3], justifyContent: 'center' }}>
            {selected ? (
              <PartRow part={selected} selected onPress={sheet.open} />
            ) : (
              <Text variant="body" tone="secondary" style={{ textAlign: 'center' }}>{pl.inspect.hint}</Text>
            )}
          </View>
        </View>
      )}
    </Screen>
  );
}
