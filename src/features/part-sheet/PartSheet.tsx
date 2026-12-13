import { useState } from 'react';
import { Linking, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Image } from 'expo-image';
import { Appear } from '@/components/Appear';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FitmentChip } from '@/components/FitmentChip';
import { StatePill } from '@/components/StatePill';
import { Text } from '@/components/Text';
import { WearBars, type WearBarPoint } from '@/components/WearBars';
import { WearGauge } from '@/components/WearGauge';
import { formatDate, formatHorizonAmount, formatHorizonOffset, formatPct, formatPln, pl } from '@/copy/pl';
import { ZONE_IMAGES } from '@/data/zoneImages';
import type { EvaluatedPart, Tip } from '@/domain/types';
import { wearHorizon } from '@/domain/wearHorizon';
import { haptics } from '@/lib/haptics';
import { radius, space } from '@/theme/layout';
import { stagger } from '@/theme/motion';

const TIP_IMAGE = 32;
const GAUGE_MAX = 112;
const GAUGE_SHARE = 0.32;   // of the content width: the facts column keeps the rest
const GAUGE_DELAY = stagger.sheetBase + stagger.sheetStep + 120;
const CHART_DELAY = stagger.sheetBase + 3 * stagger.sheetStep + 120;

export interface PartSheetProps {
  part: EvaluatedPart | null;          // null: generic tips for the car
  tip: Tip;
}

function sourceLine({ installed }: EvaluatedPart): string {
  const date = formatDate(installed.installedAt);
  if (installed.source === 'order') return pl.sheet.sourceOrder(date);
  if (installed.origin === 'factory') return pl.sheet.sourceFactory(date);
  return pl.sheet.sourceManual(date);
}

function openCategory(url: string): void {
  Linking.openURL(url).catch((error: unknown) => {
    console.error('Could not open the category link', error);
    haptics.warning();
  });
}

function TipCard({ tip, part }: { tip: Tip; part: EvaluatedPart | null }) {
  return (
    <Card style={styles.tipCard}>
      <View style={styles.tipRow}>
        {part ? (
          <Image
            source={ZONE_IMAGES[part.type.zone]}
            style={styles.tipImage}
            contentFit="cover"
            accessibilityLabel={pl.sheet.tipImageA11y}
          />
        ) : null}
        <Text variant="overline" tone="brand">{pl.sheet.tipTitle}</Text>
      </View>
      <Text variant="body">{tip.textPl}</Text>
    </Card>
  );
}

/** The wear chart of one part: now, the replacement point and how it keeps growing past it. */
function wearChart(part: EvaluatedPart): { points: WearBarPoint[]; annotation: string } {
  const h = wearHorizon(part.spec, part.wear);
  const last = h.points.length - 1;
  const labelled = new Set([0, h.crossingIndex ?? last]);
  const points = h.points.map((point, index) => ({
    label: formatHorizonOffset(h.unit, point.offset),
    ratio: point.ratio,
    state: point.state,
    emphasis: index === 0,
    valueLabel: labelled.has(index) ? formatPct(point.ratio) : undefined,
  }));
  const annotation = h.overBy !== null
    ? pl.sheet.chartOver(formatHorizonAmount(h.unit, h.overBy))
    : pl.sheet.chartCross(formatHorizonAmount(h.unit, h.amountToCrossing ?? 0));
  return { points, annotation };
}

export function PartSheet({ part, tip }: PartSheetProps) {
  const [width, setWidth] = useState(0);
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);
  const gaugeSize = width > 0 ? Math.min(GAUGE_MAX, Math.round(width * GAUGE_SHARE)) : GAUGE_MAX;

  if (!part) {
    return (
      <View style={styles.body} onLayout={onLayout}>
        <Appear index={1}>
          <FitmentChip wrap />
        </Appear>
        <Appear index={2}>
          <TipCard tip={tip} part={null} />
        </Appear>
      </View>
    );
  }

  const { spec, wear, state } = part;
  const url = spec.autofixerCategoryUrl;
  const pct = formatPct(wear.ratio);
  const [minPrice, maxPrice] = spec.priceRangePln;
  const chart = wearChart(part);

  return (
    <View style={styles.body} onLayout={onLayout}>
      <Appear index={0}>
        <StatePill state={state} />
      </Appear>
      <Appear index={1} style={styles.factsRow}>
        <WearGauge
          ratio={wear.ratio}
          state={state}
          size={gaugeSize}
          delayMs={GAUGE_DELAY}
          celebrateOnDraw
          accessibilityLabel={`${pct} ${pl.sheet.gaugeLabel}`}
        />
        <View style={styles.facts}>
          <FitmentChip wrap />
          <Text variant="caption" tone="secondary">{sourceLine(part)}</Text>
          {part.installed.model ? <Text variant="caption" tone="secondary">{pl.sheet.model(part.installed.model)}</Text> : null}
          <Text variant="bodyStrong">{pl.sheet.price(formatPln(minPrice), formatPln(maxPrice))}</Text>
        </View>
      </Appear>
      <Appear index={2}>
        <TipCard tip={tip} part={part} />
      </Appear>
      <Appear index={3} style={styles.chart}>
        <Text variant="heading">{pl.sheet.chartTitle}</Text>
        <WearBars
          points={chart.points}
          annotation={chart.annotation}
          delayMs={CHART_DELAY}
          markerLabel={pl.sheet.chartMarker}
          accessibilityLabel={`${pl.sheet.chartTitle}: ${chart.annotation}`}
        />
      </Appear>
      {url ? (
        <Appear index={4}>
          <Button label={pl.sheet.cta} icon="shopping-cart" onPress={() => openCategory(url)} />
        </Appear>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[4] },
  factsRow: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  facts: { flex: 1, minWidth: 0, gap: space[2] },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  tipCard: { gap: space[2] },
  tipImage: { width: TIP_IMAGE, height: TIP_IMAGE, borderRadius: radius.sm },
  chart: { gap: space[2] },
});
