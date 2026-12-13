import { monthsBetween } from './dates';
import type { Criticality, ISODate, InstalledPart, PartSpec, PartState, Wear, WearPoint } from './types';

export const STATE_THRESHOLDS = { newBelow: 0.1, dueSoonFrom: 0.7, replaceFrom: 1.0 } as const;

export function computeWear(spec: PartSpec, installed: InstalledPart, mileageKm: number, today: ISODate): Wear {
  const { km, months } = spec.lifespan;
  if (!km && !months) throw new Error(`Part spec ${spec.id} has neither km nor months`);

  const usedKm = Math.max(0, mileageKm - installed.installedAtKm);
  const ageMonths = monthsBetween(installed.installedAt, today);

  const kmRatio = km ? usedKm / km : null;
  const timeRatio = months ? ageMonths / months : null;
  const ratio = Math.max(kmRatio ?? -Infinity, timeRatio ?? -Infinity);
  const drivenBy = (timeRatio ?? -Infinity) > (kmRatio ?? -Infinity) ? 'time' : 'km';

  return {
    ratio,
    kmRatio,
    timeRatio,
    drivenBy,
    kmLeft: km ? Math.max(0, km - usedKm) : null,
    monthsLeft: months ? Math.max(0, months - ageMonths) : null,
  };
}

export function partState(ratio: number, criticality: Criticality): PartState {
  if (ratio >= STATE_THRESHOLDS.replaceFrom) return criticality === 'critical' ? 'urgent' : 'replace';
  if (ratio >= STATE_THRESHOLDS.dueSoonFrom) return 'dueSoon';
  if (ratio < STATE_THRESHOLDS.newBelow) return 'new';
  return 'ok';
}

/** 1.41 -> 141. Worklet: also called from the gauge's UI-thread reaction. */
export function pctOf(ratio: number): number {
  'worklet';
  return Math.round(ratio * 100);
}

export function wearSeries(
  spec: PartSpec,
  installed: InstalledPart,
  mileageKm: number,
  today: ISODate,
  offsetsKm: readonly number[],
): WearPoint[] {
  return offsetsKm.map((offsetKm) => {
    const { ratio } = computeWear(spec, installed, mileageKm + offsetKm, today);
    return { offsetKm, ratio, state: partState(ratio, spec.criticality) };
  });
}
