import { View } from 'react-native';
import { pl } from '@/copy/pl';
import type { PartState } from '@/domain/types';
import { Text } from '@/components/Text';
import { radius, space } from '@/theme/layout';
import { stateStyle } from '@/theme/stateStyle';
import { useGarage } from '@/state/GarageProvider';

const DOT = space[2];

function Count({ value, label, marker }: { value: number; label: string; marker: PartState }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[1] }}>
      <View style={{ width: DOT, height: DOT, borderRadius: radius.pill, backgroundColor: stateStyle[marker].marker }} />
      <Text variant="caption" tone="secondary">{`${value} ${label}`}</Text>
    </View>
  );
}

/** The car's overall verdict as a plain headline with a counts line; no surface of its own. */
export function HealthSummary() {
  const { health } = useGarage();
  const { counts } = health;
  const labels = pl.dashboard.countShort;

  return (
    <View style={{ gap: space[2] }}>
      <Text variant="title" accessibilityRole="header">{pl.dashboard.overall[health.overall]}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: space[4], rowGap: space[1] }}>
        <Count value={counts.urgent + counts.replace} label={labels.urgent} marker="urgent" />
        <Count value={counts.dueSoon} label={labels.soon} marker="dueSoon" />
        <Count value={counts.ok + counts.new} label={labels.ok} marker="new" />
      </View>
    </View>
  );
}
