import { View } from 'react-native';
import { ListRow } from '@/components/ListRow';
import { PartIcon } from '@/components/PartIcon';
import { StatePill } from '@/components/StatePill';
import { formatPct, formatRemaining, pl } from '@/copy/pl';
import { remaining } from '@/domain/remaining';
import type { EvaluatedPart } from '@/domain/types';
import { colors } from '@/theme/colors';
import { stateStyle } from '@/theme/stateStyle';

const ICON_COLUMN = 32;
const ICON_SIZE = 28;

export interface PartRowProps {
  part: EvaluatedPart;
  selected?: boolean;
  /** flat (default): no tile or border, hairline divider under the row. card: the bordered tile. */
  variant?: 'flat' | 'card';
  divider?: boolean;
  onPress: (partId: string) => void;   // receives part.installed.id
}

export function PartRow({ part, selected = false, variant = 'flat', divider = true, onPress }: PartRowProps) {
  const { type, state, wear, installed } = part;
  const look = stateStyle[state];
  const needsAction = state === 'urgent' || state === 'replace';
  const pct = formatPct(wear.ratio);
  const subtitle = formatRemaining(remaining(part));

  return (
    <ListRow
      title={type.namePl}
      subtitle={subtitle}
      selected={selected}
      variant={variant}
      divider={divider}
      onPress={() => onPress(installed.id)}
      accessibilityLabel={pl.row.a11y(type.namePl, pl.state[state], pct)}
      leading={
        <View style={{ width: ICON_COLUMN, alignItems: 'center' }}>
          <PartIcon partKey={type.partKey} size={ICON_SIZE} color={needsAction ? look.marker : colors.textSecondary} />
        </View>
      }
      trailing={<StatePill state={state} size="sm" wear={wear.ratio} />}
    />
  );
}
