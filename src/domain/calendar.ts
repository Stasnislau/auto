import type { ISODate } from './types';

export interface CalendarDay {
  iso: ISODate;
  day: number;
  inMonth: boolean;
  disabled: boolean;
  today: boolean;
}

export interface CalendarLimits {
  min?: ISODate;
  max?: ISODate;
  today?: ISODate;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** `month` is 0-11. */
export function daysInMonth(year: number, month: number): number {
  if (month === 1) return isLeapYear(year) ? 29 : 28;
  return [3, 5, 8, 10].includes(month) ? 30 : 31;
}

function isoOf(year: number, month: number, day: number): ISODate {
  const date = new Date(Date.UTC(year, month, day));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** Month grid starting on Monday, padded with neighbouring days to whole weeks. `month` is 0-11. */
export function monthGrid(year: number, month: number, limits: CalendarLimits = {}): CalendarDay[][] {
  const mondayOffset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const weeks = Math.ceil((mondayOffset + daysInMonth(year, month)) / 7);
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = week * 7 + weekday - mondayOffset + 1;
      const iso = isoOf(year, month, day);
      return {
        iso,
        day: Number(iso.slice(8)),
        inMonth: day >= 1 && day <= daysInMonth(year, month),
        disabled: (limits.min !== undefined && iso < limits.min) || (limits.max !== undefined && iso > limits.max),
        today: iso === limits.today,
      };
    }));
}

/** '13.12.2026' -> '2026-12-13'; null when not a real calendar date. */
export function parseDisplayDate(text: string): ISODate | null {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month - 1)) return null;
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** Month shifted by `delta`, rolling the year. `month` is 0-11. */
export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const index = year * 12 + month + delta;
  return { year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 };
}
