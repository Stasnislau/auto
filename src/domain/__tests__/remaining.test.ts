import { computeWear, partState } from '../wear';
import { remaining } from '../remaining';
import type { EvaluatedPart, InstalledPart, PartSpec } from '../types';

const TODAY = '2026-12-13';

function evaluate(lifespan: PartSpec['lifespan'], installedAt: string, installedAtKm: number, mileage: number): EvaluatedPart {
  const spec: PartSpec = {
    id: 's', carId: 'c', partKey: 'brake-pads-front', categoryPl: 'Klocki', lifespan,
    criticality: 'important', priceRangePln: [1, 2], autofixerCategoryUrl: null,
  };
  const installed: InstalledPart = { id: 'i', carId: 'c', partSpecId: 's', installedAt, installedAtKm, origin: 'replaced', source: 'order' };
  const wear = computeWear(spec, installed, mileage, TODAY);
  return { installed, spec, type: { partKey: 'brake-pads-front', namePl: 'Klocki', zone: 'brakes' }, wear, state: partState(wear.ratio, spec.criticality) };
}

describe('remaining', () => {
  it('reports how many km past the limit an overdue km part is', () => {
    // Catches: "zostało 0 km" on an overdue part (the overshoot clamped away).
    const part = evaluate({ km: 30000, months: null }, '2026-01-01', 100000, 134100);
    expect(remaining(part)).toEqual({ kind: 'over', unit: 'km', amount: 4100 });
  });

  it('reports km left before the limit', () => {
    // Catches: over/left swapped at the 100% boundary.
    const part = evaluate({ km: 30000, months: null }, '2026-01-01', 100000, 120400);
    expect(remaining(part)).toEqual({ kind: 'left', unit: 'km', amount: 9600 });
  });

  it('measures a time-driven part in months', () => {
    // Catches: km axis used for a part whose wear is driven by age.
    const part = evaluate({ km: null, months: 12 }, '2025-06-13', 100000, 100000);
    const result = remaining(part);
    expect(result).toMatchObject({ kind: 'over', unit: 'months' });
    if (result.kind === 'over') expect(result.amount).toBeCloseTo(6, 0);
  });

  it('says at-limit, not an overshoot, when wear is exactly 100%', () => {
    // Catches: "po terminie o 0 km".
    const part = evaluate({ km: 30000, months: null }, '2026-01-01', 100000, 130000);
    expect(remaining(part)).toEqual({ kind: 'atLimit' });
  });
});
