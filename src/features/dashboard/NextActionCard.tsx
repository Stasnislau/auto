import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInLeft, SlideInRight, useReducedMotion } from 'react-native-reanimated';
import { pl, formatPct, formatRemaining, formatRemainingAmount } from '@/copy/pl';
import { remaining } from '@/domain/remaining';
import type { NextAction } from '@/domain/types';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { FitmentChip } from '@/components/FitmentChip';
import { Text } from '@/components/Text';
import { WearGauge } from '@/components/WearGauge';
import { usePartSheet } from '@/features/part-sheet/PartSheetProvider';
import { haptics } from '@/lib/haptics';
import { colors } from '@/theme/colors';
import { space } from '@/theme/layout';
import { type } from '@/theme/typography';
import { useGarage } from '@/state/GarageProvider';

const FADE_IN_MS = 220;
const FADE_OUT_MS = 150;
const DOT = 6;
// Room for the tallest case (2-line title, 1-line detail, 1-line safety note), so every part gives the card the same height.
const TEXT_BLOCK = 2 * type.heading.lineHeight + type.label.lineHeight + type.caption.lineHeight + 2 * space[1];
const GAUGE = 72;
const ARROW = 40;
// Arrows sit on the gauge and text row, not on the middle of the whole card.
const ARROW_TOP = space[2] + (Math.max(GAUGE, TEXT_BLOCK) - ARROW) / 2;

function detailFor(next: NextAction): string | null {
  if (next.kind === 'healthy') {
    if (!next.part) return null;
    const left = remaining(next.part);
    if (left.kind !== 'left') return null;
    return pl.dashboard.hero.healthyDetail(next.part.type.namePl, formatRemainingAmount(left));
  }
  return formatRemaining(remaining(next.part));
}

const detailColor: Record<NextAction['kind'], string> = {
  urgent: colors.dangerText,
  replace: colors.dangerText,
  dueSoon: colors.textSecondary,
  healthy: colors.textSecondary,
};

export function NextActionCard() {
  const { next: topAction, attention } = useGarage();
  const [step, setStep] = useState({ list: attention, index: 0, dir: 1 }); // a new list (car switch, edit) resets to the first part
  const index = step.list === attention ? step.index : 0;
  const shown = attention[index];
  const next: NextAction = shown ? { kind: shown.state, part: shown } : topAction;
  const total = attention.length;
  const goTo = (to: number) => {
    haptics.select();
    setStep({ list: attention, index: to, dir: to > index ? 1 : -1 });
  };
  const { open } = usePartSheet();
  const reduced = useReducedMotion();

  const part = next.part;
  const healthy = next.kind === 'healthy';
  const title = healthy ? pl.dashboard.hero.healthyTitle : next.part.spec.categoryPl;
  const detail = detailFor(next);
  const contentKey = `${next.kind}-${part?.spec.id ?? 'none'}`;

  const stepping = total > 1;
  const arrow = (dir: -1 | 1) =>
    stepping ? (
      <View style={{ marginTop: ARROW_TOP }}>
      <IconButton
        icon={dir < 0 ? 'chevron-left' : 'chevron-right'}
        size={ARROW}
        accessibilityLabel={dir < 0 ? pl.dashboard.hero.prevPart : pl.dashboard.hero.nextPart}
        onPress={() => goTo(index + dir)}
        disabled={dir < 0 ? index === 0 : index === total - 1}
      />
      </View>
    ) : null;

  return (
    <Card variant="flat" padding={stepping ? 2 : 3} style={{ gap: space[2] }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space[1] }}>
        {arrow(-1)}
        <Animated.View
          key={contentKey}
          entering={reduced ? undefined : stepping ? (step.dir > 0 ? SlideInRight : SlideInLeft).duration(FADE_IN_MS) : FadeIn.duration(FADE_IN_MS)}
          exiting={reduced ? undefined : FadeOut.duration(FADE_OUT_MS)}
          style={{ flex: 1, gap: space[3], paddingVertical: stepping ? space[2] : 0 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
            {part ? (
              <WearGauge
                ratio={part.wear.ratio}
                state={part.state}
                size={GAUGE}
                accessibilityLabel={pl.dashboard.hero.gaugeA11y(part.type.namePl, formatPct(part.wear.ratio))}
              />
            ) : null}
            <View style={{ flex: 1, gap: space[1], minHeight: TEXT_BLOCK }}>
              <Text variant="heading" numberOfLines={2}>{title}</Text>
              {detail ? <Text variant="label" numberOfLines={1} style={{ color: detailColor[next.kind] }}>{detail}</Text> : null}
              {next.kind === 'urgent' ? <Text variant="caption" tone="secondary" numberOfLines={1}>{pl.dashboard.hero.urgentNote}</Text> : null}
            </View>
          </View>
          {healthy ? null : <FitmentChip />}
          <Button
            label={healthy ? pl.dashboard.hero.ctaDetails : pl.dashboard.hero.ctaBuy}
            onPress={() => part && open(part.installed.id)}
            disabled={!part}
          />
        </Animated.View>
        {arrow(1)}
      </View>
      {stepping ? (
        <View
          accessible
          accessibilityLabel={pl.dashboard.hero.stepA11y(index + 1, total)}
          style={{ flexDirection: 'row', justifyContent: 'center', gap: space[2], paddingBottom: space[1] }}
        >
          {attention.map((item, i) => (
            <View
              key={item.installed.id}
              style={{ width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: i === index ? colors.textPrimary : colors.borderStrong }}
            />
          ))}
        </View>
      ) : null}
    </Card>
  );
}
