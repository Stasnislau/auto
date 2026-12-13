import { StyleSheet, View } from 'react-native';
import { Appear } from '@/components/Appear';
import { BottomSheet, behindSheetProps } from '@/components/BottomSheet/BottomSheet';
import { useSheet } from '@/components/BottomSheet/useSheet';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { WearBars, type WearBarPoint } from '@/components/WearBars';
import { WearGauge } from '@/components/WearGauge';
import { formatPct } from '@/copy/pl';
import { space } from '@/theme/layout';
import { stagger } from '@/theme/motion';

const SERIES: WearBarPoint[] = [
  { label: 'teraz', ratio: 0.62, state: 'dueSoon' },
  { label: '+1 tys.', ratio: 0.71, state: 'dueSoon' },
  { label: '+2 tys.', ratio: 0.8, state: 'replace' },
  { label: '+3 tys.', ratio: 0.92, state: 'replace' },
  { label: '+4 tys.', ratio: 1.04, state: 'urgent' },
  { label: '+5 tys.', ratio: 1.18, state: 'urgent' },
];

const CHART_DELAY = stagger.sheetBase + 3 * stagger.sheetStep + 120;

export default function DevSheet() {
  const sheet = useSheet();
  const drawer = useSheet(undefined, 'left');

  return (
    <View style={styles.root}>
      <View style={styles.root} {...behindSheetProps(sheet)}>
      <Screen scroll contentStyle={styles.content}>
        <Text variant="title">Dev: bottom sheet and charts</Text>
        <Button label="Open sheet" onPress={sheet.open} />
        <Button label="Open drawer" variant="secondary" onPress={drawer.open} />
        <View style={styles.gauges}>
          <WearGauge ratio={0.2} state="new" size={72} accessibilityLabel={formatPct(0.2)} />
          <WearGauge ratio={0.55} state="ok" size={72} delayMs={100} accessibilityLabel={formatPct(0.55)} />
          <WearGauge ratio={0.85} state="dueSoon" size={72} delayMs={200} accessibilityLabel={formatPct(0.85)} />
          <WearGauge ratio={1.41} state="urgent" size={72} delayMs={300} accessibilityLabel={formatPct(1.41)} />
        </View>
        <WearBars points={SERIES} markerLabel="wymiana" accessibilityLabel="Wear series" />
      </Screen>
      </View>
      <BottomSheet sheet={drawer} accessibilityLabel="Dev drawer">
        <View style={styles.body}>
          <Appear index={0}><Text variant="title">Drawer content</Text></Appear>
          <Appear index={1}><WearBars points={SERIES} delayMs={CHART_DELAY} markerLabel="wymiana" accessibilityLabel="Wear series" /></Appear>
        </View>
      </BottomSheet>
      <BottomSheet sheet={sheet} accessibilityLabel="Dev sheet">
        <View style={styles.body}>
          <Appear index={0}>
            <Text variant="title">Sheet content</Text>
          </Appear>
          <Appear index={1} style={styles.row}>
            <WearGauge ratio={0.78} state="replace" size={112} delayMs={stagger.sheetBase + 120} accessibilityLabel={formatPct(0.78)} />
            <Text variant="body" style={styles.flex}>
              Drag past the line for a tick, flick down to close, flick up to snap back.
            </Text>
          </Appear>
          <Appear index={2}>
            <WearBars points={SERIES} delayMs={CHART_DELAY} markerLabel="wymiana" accessibilityLabel="Wear series" />
          </Appear>
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { gap: space[6], paddingTop: space[4] },
  gauges: { flexDirection: 'row', gap: space[4] },
  body: { gap: space[4], paddingTop: space[6] },
  row: { flexDirection: 'row', gap: space[4], alignItems: 'center' },
  flex: { flex: 1 },
});
