import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useReducedMotion } from 'react-native-reanimated';
import { BottomSheet, behindSheetProps } from '@/components/BottomSheet/BottomSheet';
import { useSheet } from '@/components/BottomSheet/useSheet';
import { pl } from '@/copy/pl';
import { randomTip, tipsForZone } from '@/domain/tips';
import type { Tip } from '@/domain/types';
import { useGarage } from '@/state/GarageProvider';
import { sheetTuning } from '@/theme/motion';
import { PartSheet } from './PartSheet';

export interface PartSheetApi {
  /** Opens the drawer for one part; without a part it shows generic tips for the car. */
  open: (partId?: string) => void;
  close: () => void;
}

interface Content {
  partId: string | null;
  tip: Tip;
}

const PartSheetContext = createContext<PartSheetApi | null>(null);

export function PartSheetProvider({ children }: { children: ReactNode }) {
  const { garage, parts, dispatch } = useGarage();
  const sheet = useSheet(undefined, 'left');
  const reduced = useReducedMotion();
  const lastTipIdRef = useRef<string | null>(null);
  const [openCount, setOpenCount] = useState(0);
  const [content, setContent] = useState<Content | null>(null);
  const { open: openSheet, close: closeSheet, progress } = sheet;

  const open = useCallback((partId?: string) => {
    const part = partId === undefined ? null : parts.find((p) => p.installed.id === partId);
    if (part === undefined) throw new Error(`Unknown part ${partId}`);
    const pool = part ? tipsForZone(garage.tips, part.type.zone) : garage.tips.filter((t) => t.zone === null);
    const tip = randomTip(pool, lastTipIdRef.current);
    lastTipIdRef.current = tip.id;
    if (part) dispatch({ type: 'selectPart', partId: part.installed.id });
    setContent({ partId: part ? part.installed.id : null, tip });
    setOpenCount((n) => n + 1);
    openSheet();
  }, [garage, parts, dispatch, openSheet]);

  const api = useMemo<PartSheetApi>(() => ({ open, close: closeSheet }), [open, closeSheet]);

  const depthStyle = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? 1 : interpolate(progress.value, [0, 1], [1, sheetTuning.depthScale], Extrapolation.CLAMP) }],
  }));

  const shown = content ? (content.partId ? parts.find((p) => p.installed.id === content.partId) ?? null : null) : null;

  return (
    <PartSheetContext.Provider value={api}>
      <View style={styles.root}>
        <Animated.View style={[styles.root, depthStyle]} {...behindSheetProps(sheet)}>{children}</Animated.View>
        <BottomSheet sheet={sheet} accessibilityLabel={pl.sheet.a11y} title={content ? (shown ? shown.spec.categoryPl : pl.sheet.genericTitle) : undefined}>
          {content ? <PartSheet key={openCount} part={shown} tip={content.tip} /> : null}
        </BottomSheet>
      </View>
    </PartSheetContext.Provider>
  );
}

export function usePartSheet(): PartSheetApi {
  const value = useContext(PartSheetContext);
  if (!value) throw new Error('usePartSheet must be used inside PartSheetProvider');
  return value;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
