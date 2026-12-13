import { partState } from './wear';
import type { PartSpec, PartState, Wear } from './types';

export const HORIZON_STEPS = 6;
const CROSSING_REACH = 1.3;      // the horizon runs this far past the replacement point
const OVERDUE_REACH = 0.1;       // overdue parts: at least this share of the lifespan
const OVERDUE_GROWTH = 0.5;      // ...or this share of how far past due they already are
const MIN_STEP_SHARE = 1 / 50;   // a step never shrinks below this share of the lifespan
const EPSILON = 1e-9;

export interface HorizonPoint {
  offset: number;     // km or months from now
  ratio: number;
  state: PartState;
}

export interface WearHorizon {
  unit: 'km' | 'months';
  step: number;
  points: HorizonPoint[];
  crossingIndex: number | null;        // first point at/over 100%; null when already over at "now"
  amountToCrossing: number | null;     // km or months left; null when overdue
  overBy: number | null;               // km or months past the limit; null when not overdue
}

/** Smallest 1, 2 or 5 x 10^k that is >= x. */
function niceStepUp(x: number): number {
  const base = 10 ** Math.floor(Math.log10(x));
  const m = x / base;
  const factor = m <= 1 + EPSILON ? 1 : m <= 2 + EPSILON ? 2 : m <= 5 + EPSILON ? 5 : 10;
  return factor * base;
}

/** Wear at tidy steps from now to a bit past the replacement point, on the axis that drives the part's wear. */
export function wearHorizon(spec: PartSpec, wear: Wear): WearHorizon {
  const unit = wear.drivenBy === 'time' ? 'months' : 'km';
  const lifespan = unit === 'km' ? spec.lifespan.km : spec.lifespan.months;
  if (!lifespan) throw new Error(`Part spec ${spec.id} has no ${unit} lifespan`);

  const overdue = wear.ratio >= 1;
  const left = overdue ? 0 : (1 - wear.ratio) * lifespan;
  const over = overdue ? (wear.ratio - 1) * lifespan : 0;
  const span = overdue ? Math.max(over * OVERDUE_GROWTH, lifespan * OVERDUE_REACH) : left * CROSSING_REACH;
  const step = niceStepUp(Math.max(span / (HORIZON_STEPS - 1), lifespan * MIN_STEP_SHARE));

  const points = Array.from({ length: HORIZON_STEPS }, (_, i) => {
    const offset = i * step;
    const ratio = wear.ratio + offset / lifespan;
    return { offset, ratio, state: partState(ratio + EPSILON, spec.criticality) };
  });
  const crossing = points.findIndex((p) => p.ratio >= 1 - EPSILON);

  return {
    unit,
    step,
    points,
    crossingIndex: overdue || crossing < 0 ? null : crossing,
    amountToCrossing: overdue ? null : left,
    overBy: overdue ? over : null,
  };
}
