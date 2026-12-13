import type { EvaluatedPart } from './types';

export type Remaining = { kind: 'left' | 'over'; unit: 'km' | 'months'; amount: number } | { kind: 'atLimit' };

/** How far a part is from its limit on the axis that drives its wear: what is left, or how far past it is. */
export function remaining({ wear, spec }: EvaluatedPart): Remaining {
  const unit = wear.drivenBy === 'time' ? 'months' : 'km';
  const left = unit === 'km' ? wear.kmLeft : wear.monthsLeft;
  const lifespan = unit === 'km' ? spec.lifespan.km : spec.lifespan.months;
  if (wear.ratio < 1) return { kind: 'left', unit, amount: left ?? 0 };
  const over = lifespan ? Math.round((wear.ratio - 1) * lifespan * 100) / 100 : 0;
  return over > 0 ? { kind: 'over', unit, amount: over } : { kind: 'atLimit' };
}
