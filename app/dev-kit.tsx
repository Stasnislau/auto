import { useState } from 'react';
import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePill } from '@/components/StatePill';
import { Text, type TextTone, type TextVariant } from '@/components/Text';
import { pl } from '@/copy/pl';
import type { PartState } from '@/domain/types';
import { colors } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { stateStyle } from '@/theme/stateStyle';

const STATES: PartState[] = ['urgent', 'replace', 'dueSoon', 'ok', 'new'];
const VARIANTS: TextVariant[] = ['display', 'title', 'heading', 'body', 'bodyStrong', 'caption', 'overline', 'number', 'numberLg'];
const TONES: TextTone[] = ['primary', 'secondary', 'muted', 'brand'];
const TILE = 40;
const noop = () => undefined;

const gap = { gap: space[3] } as const;

/** Dev-only showcase of the shared kit (deleted in wave 4). */
export default function DevKit() {
  const [selected, setSelected] = useState<PartState>('replace');

  return (
    <Screen scroll contentStyle={{ gap: space[6], paddingVertical: space[4] }}>
      <View style={gap}>
        <SectionHeader title={pl.dashboard.inspectTitle} action={{ label: pl.dashboard.topAll, onPress: noop }} />
        {VARIANTS.map((variant) => (
          <Text key={variant} variant={variant} numberOfLines={1}>
            {pl.dashboard.carOverline} 218 400
          </Text>
        ))}
        {TONES.map((tone) => (
          <Text key={tone} variant="bodyStrong" tone={tone}>
            {pl.dashboard.healthTitle}
          </Text>
        ))}
        <View style={{ backgroundColor: colors.brandPrimaryPressed, padding: space[3], borderRadius: radius.md }}>
          <Text variant="bodyStrong" tone="onPrimary">
            {pl.dashboard.healthTitle}
          </Text>
        </View>
      </View>

      <View style={gap}>
        <SectionHeader title={pl.dashboard.healthTitle} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
          {STATES.map((state) => (
            <StatePill key={state} state={state} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
          {STATES.map((state) => (
            <StatePill key={state} state={state} size="sm" />
          ))}
        </View>
      </View>

      <View style={gap}>
        <SectionHeader title={pl.dashboard.hero.ctaBuy} />
        <Button label={pl.sheet.cta} onPress={noop} />
        <Button label={pl.sheet.cta} onPress={noop} icon="shopping-cart" />
        <Button label={pl.dashboard.hero.ctaDetails} onPress={noop} variant="secondary" />
        <Button label={pl.dashboard.hero.ctaDetails} onPress={noop} variant="secondary" icon="arrow-right" />
        <Button label={pl.sheet.cta} onPress={noop} disabled />
        <View style={{ flexDirection: 'row', gap: space[3] }}>
          <IconButton icon="x" onPress={noop} accessibilityLabel={pl.sheet.close} />
          <IconButton icon="arrow-left" onPress={noop} accessibilityLabel={pl.inspect.back} size={40} />
        </View>
      </View>

      <View style={gap}>
        <SectionHeader title={pl.dashboard.topTitle} />
        <Card>
          <Text variant="heading">{pl.dashboard.overall.attention}</Text>
          <Text variant="body" tone="secondary">
            {pl.dashboard.hero.replaceDetail('141%')}
          </Text>
        </Card>
        <Card onPress={noop} accessibilityLabel={pl.dashboard.inspectTitle}>
          <Text variant="heading">{pl.dashboard.inspectTitle}</Text>
        </Card>
        {STATES.map((state) => (
          <ListRow
            key={state}
            title={pl.dashboard.topTitle}
            subtitle={pl.row.wear('86%')}
            accessibilityLabel={`${pl.dashboard.topTitle}, ${pl.state[state]}`}
            selected={selected === state}
            onPress={() => setSelected(state)}
            leading={
              <View
                style={{
                  width: TILE,
                  height: TILE,
                  borderRadius: radius.lg,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: stateStyle[state].tint,
                }}
              >
                <Feather name={stateStyle[state].icon} size={space[5]} color={stateStyle[state].marker} />
              </View>
            }
            trailing={<StatePill state={state} size="sm" />}
          />
        ))}
        <ListRow title={pl.dashboard.inspectTitle} accessibilityLabel={pl.dashboard.inspectTitle} />
      </View>
    </Screen>
  );
}
