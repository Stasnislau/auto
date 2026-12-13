import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { formatDate, pl } from '@/copy/pl';
import { monthGrid, parseDisplayDate, shiftMonth } from '@/domain/calendar';
import { DEMO_TODAY } from '@/domain/dates';
import type { ISODate } from '@/domain/types';
import { haptics } from '@/lib/haptics';
import { colors } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { Text } from './Text';

const FIELD_HEIGHT = 56;
const CELL = 40;
const YEAR_COLUMNS = 4;
const YEAR_LIST_HEIGHT = 240;
const YEAR_SPAN = 60;
const ICON_SIZE = 20;

export interface DateFieldProps {
  label: string;
  /** DD.MM.RRRR, the same text the form validates. */
  value: string;
  onChange: (value: string) => void;
  min?: ISODate;
  max?: ISODate;
  error?: string;
}

/** Date field with an inline calendar: month grid, Polish names, Monday first, tap the title for a year list. */
export function DateField({ label, value, onChange, min, max, error }: DateFieldProps) {
  const selected = parseDisplayDate(value);
  const [open, setOpen] = useState(false);
  const [yearList, setYearList] = useState(false);
  const [view, setView] = useState(() => {
    const [year, month] = (selected ?? max ?? DEMO_TODAY).split('-').map(Number);
    return { year, month: month - 1 };
  });

  const topYear = Number((max ?? DEMO_TODAY).slice(0, 4));
  const bottomYear = min ? Number(min.slice(0, 4)) : topYear - YEAR_SPAN;
  const years = Array.from({ length: topYear - bottomYear + 1 }, (_, i) => topYear - i);
  const grid = monthGrid(view.year, view.month, { min, max, today: DEMO_TODAY });

  const toggle = () => {
    setOpen((current) => !current);
    setYearList(false);
    haptics.select();
  };
  const pick = (iso: ISODate) => {
    onChange(formatDate(iso));
    setOpen(false);
    haptics.select();
  };
  const borderColor = error ? colors.danger : open ? colors.brandPrimary : colors.borderStrong;

  return (
    <View style={{ gap: space[1] }}>
      <Text variant="label" tone="secondary">{label}</Text>
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        accessibilityHint={pl.calendar.pickDate}
        style={{
          height: FIELD_HEIGHT, paddingHorizontal: space[4], borderRadius: radius.sm,
          borderWidth: open || error ? 2 : 1, borderColor, backgroundColor: colors.surfaceRaised,
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <Text variant="body">{value}</Text>
        <Feather name="calendar" size={ICON_SIZE} color={colors.textSecondary} />
      </Pressable>
      {error ? (
        <Text variant="caption" style={{ color: colors.dangerText }} accessibilityRole="alert">{error}</Text>
      ) : null}
      {open ? (
        <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: space[3], gap: space[2] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <ArrowButton
              icon="chevron-left" label={pl.calendar.prev} disabled={yearList}
              onPress={() => setView((v) => shiftMonth(v.year, v.month, -1))}
            />
            <Pressable
              onPress={() => setYearList((current) => !current)}
              accessibilityRole="button"
              accessibilityLabel={pl.calendar.pickYear}
              style={{ minHeight: CELL, justifyContent: 'center', paddingHorizontal: space[3] }}
            >
              <Text variant="body">{`${pl.calendar.months[view.month]} ${view.year}`}</Text>
            </Pressable>
            <ArrowButton
              icon="chevron-right" label={pl.calendar.next} disabled={yearList}
              onPress={() => setView((v) => shiftMonth(v.year, v.month, 1))}
            />
          </View>
          {yearList ? (
            <ScrollView style={{ maxHeight: YEAR_LIST_HEIGHT }} nestedScrollEnabled>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {years.map((year) => (
                  <Pressable
                    key={year}
                    onPress={() => { setView((v) => ({ ...v, year })); setYearList(false); haptics.select(); }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: year === view.year }}
                    style={{ width: `${100 / YEAR_COLUMNS}%`, height: CELL, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Text variant="body" tone={year === view.year ? 'primary' : 'secondary'}
                      style={year === view.year ? { color: colors.brandPrimary } : undefined}>{String(year)}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          ) : (
            <View>
              <View style={{ flexDirection: 'row' }}>
                {pl.calendar.weekdays.map((name) => (
                  <View key={name} style={{ flex: 1, alignItems: 'center' }}>
                    <Text variant="caption" tone="secondary">{name}</Text>
                  </View>
                ))}
              </View>
              {grid.map((week) => (
                <View key={week[0].iso} style={{ flexDirection: 'row' }}>
                  {week.map((day) => {
                    const chosen = day.iso === selected;
                    return (
                      <Pressable
                        key={day.iso}
                        disabled={day.disabled}
                        onPress={() => pick(day.iso)}
                        accessibilityRole="button"
                        accessibilityLabel={formatDate(day.iso)}
                        accessibilityState={{ disabled: day.disabled, selected: chosen }}
                        style={{ flex: 1, height: CELL, alignItems: 'center', justifyContent: 'center' }}
                      >
                        <View style={{
                          width: CELL - space[1], height: CELL - space[1], borderRadius: radius.pill,
                          alignItems: 'center', justifyContent: 'center',
                          backgroundColor: chosen ? colors.brandPrimary : undefined,
                          borderWidth: day.today && !chosen ? 1 : 0, borderColor: colors.brandPrimary,
                        }}>
                          <Text
                            variant="body"
                            style={{
                              color: chosen ? colors.textOnPrimary
                                : day.disabled || !day.inMonth ? colors.borderStrong : colors.textPrimary,
                            }}
                          >{String(day.day)}</Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>
          )}
        </View>
      ) : null}
    </View>
  );
}

interface ArrowButtonProps {
  icon: 'chevron-left' | 'chevron-right';
  label: string;
  disabled: boolean;
  onPress: () => void;
}

function ArrowButton({ icon, label, disabled, onPress }: ArrowButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{ width: CELL, height: CELL, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : 1 }}
    >
      <Feather name={icon} size={ICON_SIZE} color={colors.textPrimary} />
    </Pressable>
  );
}
