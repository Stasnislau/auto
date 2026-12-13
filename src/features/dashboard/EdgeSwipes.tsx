import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useCarDrawer } from '@/features/car-drawer/CarDrawerProvider';
import { usePartsDrawer } from '@/features/parts-drawer/PartsDrawerProvider';

const EDGE_WIDTH = 20;
const OPEN_DISTANCE = 40;

function EdgeStrip({ side, onOpen }: { side: 'left' | 'right'; onOpen: () => void }) {
  const inward = side === 'left' ? 1 : -1;
  const pan = usePanGesture({
    runOnJS: true,
    activeOffsetX: side === 'left' ? [-1000, 10] : [-10, 1000],
    onDeactivate: (e) => {
      if (!e.canceled && e.translationX * inward > OPEN_DISTANCE) onOpen();
    },
  });
  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.strip, side === 'left' ? { left: 0 } : { right: 0 }]} collapsable={false} />
    </GestureDetector>
  );
}

/** Invisible edge strips on the dashboard: swipe in from the left for the car drawer, from the right for the parts drawer. */
export function EdgeSwipes() {
  const carDrawer = useCarDrawer();
  const partsDrawer = usePartsDrawer();
  return (
    <>
      <EdgeStrip side="left" onOpen={carDrawer.open} />
      <EdgeStrip side="right" onOpen={partsDrawer.open} />
    </>
  );
}

const styles = StyleSheet.create({
  strip: { position: 'absolute', top: 0, bottom: 0, width: EDGE_WIDTH },
});
