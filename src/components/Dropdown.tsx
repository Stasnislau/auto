import { memo, useCallback, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  FlatList, Modal, Pressable, StyleSheet, TextInput, useWindowDimensions, View, type ListRenderItemInfo,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { pl } from '@/copy/pl';
import { haptics } from '@/lib/haptics';
import { colors } from '@/theme/colors';
import { elevation, radius, space } from '@/theme/layout';
import { ease, sheetTuning } from '@/theme/motion';
import { usePressScale } from './Card';
import { filterOptions } from './dropdownSearch';
import { Text } from './Text';

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
  sublabel?: string;
}

export interface DropdownProps<T extends string> {
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  accessibilityLabel: string;
  /** Force the search field on or off; default: on above `searchThreshold` options. */
  searchable?: boolean;
  searchThreshold?: number;
  searchPlaceholder?: string;
  emptyLabel?: string;
}

interface Anchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

const MENU_START_SCALE = 0.96;
const MENU_SLIDE = 8;
const OPEN_MS = 220;
const CLOSE_MS = 180;
const MENU_GAP = space[1];
const MENU_EDGE = space[4];
const ROW_HEIGHT = 52;
const VISIBLE_ROWS = 5.5;
const SEARCH_HEIGHT = 48;
const FIELD_MIN_HEIGHT = 56;
const CHEVRON_SIZE = 20;
const CHEVRON_OPEN_DEG = 180;
const DEFAULT_SEARCH_THRESHOLD = 8;
const INITIAL_ROWS = Math.ceil(VISIBLE_ROWS) + 2;

interface RowProps<T extends string> {
  option: DropdownOption<T>;
  selected: boolean;
  onSelect: (value: T) => void;
}

function RowImpl<T extends string>({ option, selected, onSelect }: RowProps<T>) {
  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityLabel={option.sublabel ? `${option.label}, ${option.sublabel}` : option.label}
      accessibilityState={{ selected }}
      onPress={() => onSelect(option.value)}
      style={({ pressed }) => [styles.row, selected && styles.rowSelected, pressed && styles.rowPressed]}
    >
      <View style={styles.fieldText}>
        <Text variant="bodyStrong" numberOfLines={1}>{option.label}</Text>
        {option.sublabel ? <Text variant="caption" tone="muted" numberOfLines={1}>{option.sublabel}</Text> : null}
      </View>
      {selected ? <Feather name="check" size={space[5]} color={colors.brandPrimaryPressed} /> : null}
    </Pressable>
  );
}
const Row = memo(RowImpl) as typeof RowImpl;

export function Dropdown<T extends string>({
  value, options, onChange, accessibilityLabel, searchable: searchableProp,
  searchThreshold = DEFAULT_SEARCH_THRESHOLD,
  searchPlaceholder = pl.dashboard.carSearchPlaceholder,
  emptyLabel = pl.dashboard.carSearchEmpty,
}: DropdownProps<T>) {
  const reduced = useReducedMotion();
  const { height: windowHeight } = useWindowDimensions();
  const { scaleStyle, pressHandlers } = usePressScale();
  const fieldRef = useRef<ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState('');
  const progress = useSharedValue(0);

  const current = options.find((option) => option.value === value);
  const searchable = searchableProp ?? options.length > searchThreshold;
  const visible = useMemo(() => (searchable ? filterOptions(options, query) : options), [searchable, options, query]);
  const selectedIndex = query ? -1 : visible.findIndex((option) => option.value === value);

  const unmount = () => {
    setMounted(false);
    setQuery('');
  };

  const animateTo = (target: 0 | 1) => {
    const duration = reduced ? sheetTuning.reducedFadeMs : target === 1 ? OPEN_MS : CLOSE_MS;
    progress.value = withTiming(target, { duration, easing: ease }, (finished) => {
      if (finished && target === 0) scheduleOnRN(unmount);
    });
  };

  const open = () => {
    fieldRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setMounted(true);
      animateTo(1);
    });
  };

  const close = () => animateTo(0);

  const choose = useCallback((next: T) => {
    if (next !== value) {
      haptics.select();
      onChange(next);
    }
    animateTo(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animateTo closes over reduced only
  }, [value, onChange, reduced]);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<DropdownOption<T>>) => (
      <Row option={item} selected={item.value === value} onSelect={choose} />
    ),
    [value, choose],
  );
  const keyExtractor = useCallback((item: DropdownOption<T>) => item.value, []);
  const getItemLayout = useCallback(
    (_: ArrayLike<DropdownOption<T>> | null | undefined, index: number) => ({ length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index }),
    [],
  );

  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${progress.value * CHEVRON_OPEN_DEG}deg` }] }));

  const placement = (() => {
    if (!anchor) return null;
    const wanted = ROW_HEIGHT * VISIBLE_ROWS + (searchable ? SEARCH_HEIGHT : 0);
    const below = windowHeight - (anchor.y + anchor.height + MENU_GAP) - MENU_EDGE;
    const above = anchor.y - MENU_GAP - MENU_EDGE;
    const flip = below < wanted && above > below;
    const maxHeight = Math.max(ROW_HEIGHT * 2, Math.min(wanted, flip ? above : below));
    const listHeight = Math.min(visible.length, VISIBLE_ROWS) * ROW_HEIGHT;
    return flip
      ? { bottom: windowHeight - anchor.y + MENU_GAP, maxHeight, origin: 'bottom' as const, listHeight }
      : { top: anchor.y + anchor.height + MENU_GAP, maxHeight, origin: 'top' as const, listHeight };
  })();

  const slide = placement?.origin === 'bottom' ? MENU_SLIDE : -MENU_SLIDE;
  const menuStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: reduced
      ? []
      : [
        { translateY: slide * (1 - progress.value) },
        { scale: MENU_START_SCALE + (1 - MENU_START_SCALE) * progress.value },
      ],
  }));

  return (
    <View ref={fieldRef} collapsable={false}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${accessibilityLabel}: ${current?.label ?? ''}`}
        accessibilityState={{ expanded: mounted }}
        onPress={open}
        {...pressHandlers}
      >
        <Animated.View style={[styles.field, scaleStyle]}>
          <View style={styles.fieldText}>
            <Text variant="bodyStrong" numberOfLines={1}>{current?.label ?? ''}</Text>
            {current?.sublabel ? <Text variant="caption" tone="muted" numberOfLines={1}>{current.sublabel}</Text> : null}
          </View>
          <Animated.View style={chevronStyle}>
            <Feather name="chevron-down" size={CHEVRON_SIZE} color={colors.textSecondary} />
          </Animated.View>
        </Animated.View>
      </Pressable>

      <Modal visible={mounted} transparent animationType="none" statusBarTranslucent onRequestClose={close}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          onPress={close}
        />
        {anchor && placement ? (
          <Animated.View
            accessibilityRole="menu"
            style={[
              styles.menu,
              {
                left: anchor.x, width: anchor.width, maxHeight: placement.maxHeight, transformOrigin: placement.origin,
                ...('top' in placement ? { top: placement.top } : { bottom: placement.bottom }),
              },
              menuStyle,
            ]}
          >
            {searchable ? (
              <View style={styles.search}>
                <Feather name="search" size={space[4]} color={colors.textMuted} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder={searchPlaceholder}
                  placeholderTextColor={colors.textMuted}
                  accessibilityLabel={searchPlaceholder}
                  autoCorrect={false}
                  autoCapitalize="none"
                  returnKeyType="search"
                  style={styles.searchInput}
                />
              </View>
            ) : null}
            {visible.length === 0 ? (
              <View style={styles.empty}>
                <Text variant="caption" tone="muted">{emptyLabel}</Text>
              </View>
            ) : (
              <FlatList
                data={visible}
                extraData={value}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                getItemLayout={getItemLayout}
                initialScrollIndex={selectedIndex > 0 ? selectedIndex : undefined}
                initialNumToRender={INITIAL_ROWS}
                maxToRenderPerBatch={INITIAL_ROWS}
                windowSize={5}
                keyboardShouldPersistTaps="handled"
                style={{ height: placement.listHeight, flexGrow: 0 }}
              />
            )}
          </Animated.View>
        ) : null}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: FIELD_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderStrong,
    borderWidth: 1,
    borderRadius: radius.sm,
  },
  fieldText: { flex: 1 },
  menu: {
    position: 'absolute',
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderStrong,
    borderWidth: 1,
    borderRadius: radius.sm,
    overflow: 'hidden',
    ...elevation.sm,
  },
  search: {
    height: SEARCH_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  searchInput: { flex: 1, paddingVertical: 0, fontSize: 16, color: colors.textPrimary },
  empty: { height: ROW_HEIGHT, justifyContent: 'center', paddingHorizontal: space[4] },
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingHorizontal: space[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowSelected: { backgroundColor: colors.brandPrimaryTint },
  rowPressed: { backgroundColor: colors.surface },
});
