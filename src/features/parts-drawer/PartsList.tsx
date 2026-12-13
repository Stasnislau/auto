import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ListRow } from '@/components/ListRow';
import { StatePill } from '@/components/StatePill';
import { formatDate, formatKm, pl } from '@/copy/pl';
import type { EvaluatedPart } from '@/domain/types';
import { useGarage } from '@/state/GarageProvider';
import { colors } from '@/theme/colors';

const EDIT_ICON = 18;

function subtitle({ installed }: EvaluatedPart): string {
  const base = `${pl.partsDrawer.replacedOn(formatDate(installed.installedAt))}, ${formatKm(installed.installedAtKm)}`;
  return installed.model ? `${base} · ${installed.model}` : base;
}

export function PartsList({ onEdit }: { onEdit: (part: EvaluatedPart) => void }) {
  const { parts } = useGarage();
  return (
    <View accessibilityLabel={pl.partsDrawer.listA11y}>
      {parts.map((part) => (
        <ListRow
          key={part.installed.id}
          variant="flat"
          divider
          title={part.type.namePl}
          subtitle={subtitle(part)}
          meta={<StatePill state={part.state} size="sm" wear={part.wear.ratio} />}
          trailing={<Feather name="edit-2" size={EDIT_ICON} color={colors.textSecondary} />}
          onPress={() => onEdit(part)}
          accessibilityLabel={pl.partsDrawer.editA11y(part.type.namePl)}
        />
      ))}
    </View>
  );
}
