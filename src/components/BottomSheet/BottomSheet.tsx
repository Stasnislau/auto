import { useEffect, useState, type ReactNode } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, elevation, palette, radius, space } from '@/theme';
import { sheetTuning } from '@/theme/motion';
import { pl } from '@/copy/pl';
import { IconButton } from '../IconButton';
import { Text } from '../Text';
import { edgeOffset, isSideEdge } from './sheetPhysics';
import type { SheetApi } from './useSheet';

const BACKDROP_TAIL_OPACITY = 0.08;
const BACKDROP_TAIL_START = 0.85;
const HANDLE_WIDTH = 36;
const HANDLE_HEIGHT = 4;
const CLOSE_SIZE = 32;
const HEADER_MIN = 40;
const MAX_HEIGHT = '88%';
const DRAWER_WIDTH = '86%';
const DRAWER_MAX_WIDTH = 380;

interface BottomSheetProps {
  sheet: SheetApi;
  accessibilityLabel: string;
  /** Shown in the header row, left of the close button. */
  title?: string;
  children: ReactNode;
}

/** Spread on the content behind the sheet: Android has no accessibilityViewIsModal, so hide it from TalkBack while the sheet is mounted. */
export function behindSheetProps(sheet: Pick<SheetApi, 'isMounted'>) {
  return sheet.isMounted
    ? { importantForAccessibility: 'no-hide-descendants' as const, accessibilityElementsHidden: true }
    : { importantForAccessibility: 'auto' as const, accessibilityElementsHidden: false };
}

function useKeyboardHeight(active: boolean): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (!active) return;
    const show = Keyboard.addListener('keyboardDidShow', (e) => setHeight(e.endCoordinates.height));
    const hide = Keyboard.addListener('keyboardDidHide', () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
      setHeight(0);
    };
  }, [active]);
  return height;
}

export function BottomSheet({ sheet, accessibilityLabel, title, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { travel, extent, fade, edge } = sheet;
  const left = isSideEdge(edge);
  const right = edge === 'right';
  const keyboard = useKeyboardHeight(left && sheet.isMounted);

  const backdropStyle = useAnimatedStyle(() => {
    const H = extent.value;
    if (H === 0) return { opacity: 0 };
    return {
      opacity: fade.value * interpolate(
        travel.value,
        [0, H * BACKDROP_TAIL_START, H],
        [sheetTuning.backdropMax, BACKDROP_TAIL_OPACITY, 0],
        Extrapolation.CLAMP,
      ),
    };
  });
  const sheetStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: [{ translateX: edgeOffset(edge, travel.value).x }, { translateY: edgeOffset(edge, travel.value).y }],
  }));

  if (!sheet.isMounted) return null;

  return (
    <View key={sheet.mountKey} style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={sheet.close}
        accessibilityRole="button"
        accessibilityLabel={pl.sheet.close}
      >
        <Animated.View style={[styles.backdrop, backdropStyle]} />
      </Pressable>
      <GestureDetector gesture={sheet.gesture}>
        <Animated.View
          onLayout={sheet.onLayout}
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          style={[
            left ? (right ? styles.drawerRight : styles.drawer) : styles.sheet,
            left
              ? { top: insets.top, paddingTop: space[3], paddingBottom: Math.max(insets.bottom, keyboard) + space[4], [right ? 'paddingRight' : 'paddingLeft']: space[4] + sheetTuning.overbleed }
              : { paddingBottom: insets.bottom + space[4] + sheetTuning.overbleed },
            sheetStyle,
          ]}
        >
          <View style={styles.header}>
            {left ? null : <View style={styles.handle} />}
            {title ? <Text variant="title" accessibilityRole="header" numberOfLines={2} style={styles.headerTitle}>{title}</Text> : null}
            <IconButton icon="x" size={CLOSE_SIZE} onPress={sheet.close} accessibilityLabel={pl.sheet.close} />
          </View>
          {left ? <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">{children}</ScrollView> : children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.brandSecondary },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: -sheetTuning.overbleed,
    maxHeight: MAX_HEIGHT,
    backgroundColor: colors.surfaceRaised,
    borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet,
    paddingHorizontal: space[4], paddingTop: space[2],
    ...elevation.sheet,
  },
  drawer: {
    position: 'absolute', left: -sheetTuning.overbleed, top: 0, bottom: 0,
    width: DRAWER_WIDTH, maxWidth: DRAWER_MAX_WIDTH,
    backgroundColor: colors.surfaceRaised,
    borderTopRightRadius: radius.sheet, borderBottomRightRadius: radius.sheet,
    paddingRight: space[4],
    ...elevation.lg,
  },
  drawerRight: {
    position: 'absolute', right: -sheetTuning.overbleed, top: 0, bottom: 0,
    width: DRAWER_WIDTH, maxWidth: DRAWER_MAX_WIDTH,
    backgroundColor: colors.surfaceRaised,
    borderTopLeftRadius: radius.sheet, borderBottomLeftRadius: radius.sheet,
    paddingLeft: space[4],
    ...elevation.lg,
  },
  header: { minHeight: HEADER_MIN, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: space[3] },
  headerTitle: { flex: 1 },
  handle: {
    position: 'absolute', top: 0, left: '50%', marginLeft: -HANDLE_WIDTH / 2, width: HANDLE_WIDTH, height: HANDLE_HEIGHT, borderRadius: radius.pill,
    backgroundColor: palette.grey[300],
  },
});
