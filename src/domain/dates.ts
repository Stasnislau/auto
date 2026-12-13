import type { ISODate } from './types';

export const DEMO_TODAY: ISODate = '2026-12-13';
export const DAYS_PER_MONTH = 30.4375;

const MS_PER_DAY = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function toUtcDay(date: ISODate): number {
  const match = ISO_DATE.exec(date);
  if (!match) throw new Error(`Malformed date: ${date}`);
  const [, y, m, d] = match;
  const ms = Date.UTC(Number(y), Number(m) - 1, Number(d));
  const check = new Date(ms);
  if (
    check.getUTCFullYear() !== Number(y) ||
    check.getUTCMonth() !== Number(m) - 1 ||
    check.getUTCDate() !== Number(d)
  ) {
    throw new Error(`Malformed date: ${date}`);
  }
  return ms / MS_PER_DAY;
}

export function monthsBetween(from: ISODate, to: ISODate): number {
  const days = toUtcDay(to) - toUtcDay(from);
  return Math.max(0, days) / DAYS_PER_MONTH;
}
