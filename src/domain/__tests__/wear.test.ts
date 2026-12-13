import { monthsBetween } from '../dates';
import { computeWear, partState, wearSeries } from '../wear';
import type { InstalledPart, PartSpec } from '../types';

function makeSpec(overrides: Partial<PartSpec> = {}): PartSpec {
  return {
    id: 'spec-1',
    carId: 'car-1',
    partKey: 'brake-pads-front',
    categoryPl: 'Klocki',
    lifespan: { km: 50000, months: null },
    criticality: 'important',
    priceRangePln: [100, 200],
    autofixerCategoryUrl: null,
    ...overrides,
  };
}

function makeInstalled(overrides: Partial<InstalledPart> = {}): InstalledPart {
  return {
    id: 'inst-1',
    carId: 'car-1',
    partSpecId: 'spec-1',
    installedAt: '2026-06-13',
    installedAtKm: 100000,
    origin: 'replaced',
    source: 'order',
    ...overrides,
  };
}

const TODAY = '2026-12-13';

describe('computeWear', () => {
  it('ignores age for a km-only part', () => {
    // Catches: time ratio computed for a `months: null` part.
    const wear = computeWear(makeSpec(), makeInstalled({ installedAt: '2000-01-01' }), 125000, TODAY);
    expect(wear.timeRatio).toBeNull();
    expect(wear.monthsLeft).toBeNull();
    expect(wear.ratio).toBeCloseTo(0.5);
    expect(wear.drivenBy).toBe('km');
  });

  it('ignores mileage for a time-only part', () => {
    // Catches: km ratio computed for a `km: null` part.
    const spec = makeSpec({ lifespan: { km: null, months: 24 } });
    const wear = computeWear(spec, makeInstalled({ installedAt: '2025-12-13' }), 900000, TODAY);
    expect(wear.kmRatio).toBeNull();
    expect(wear.kmLeft).toBeNull();
    expect(wear.drivenBy).toBe('time');
    // 365 days / 30.4375 days-per-month / 24 months
    expect(wear.ratio).toBeCloseTo(365 / 30.4375 / 24, 10);
  });

  it('takes the larger of km and time ratio and names the driver', () => {
    // Catches: `min` instead of `max`, or `drivenBy` inverted.
    const spec = makeSpec({ lifespan: { km: 100000, months: 12 } });
    const timeDriven = computeWear(spec, makeInstalled({ installedAt: '2026-03-13' }), 110000, TODAY);
    expect(timeDriven.ratio).toBe(timeDriven.timeRatio);
    expect(timeDriven.ratio).toBeGreaterThan(timeDriven.kmRatio ?? 0);
    expect(timeDriven.drivenBy).toBe('time');

    const kmDriven = computeWear(spec, makeInstalled({ installedAt: '2026-11-13' }), 190000, TODAY);
    expect(kmDriven.ratio).toBe(kmDriven.kmRatio);
    expect(kmDriven.ratio).toBeGreaterThan(kmDriven.timeRatio ?? 0);
    expect(kmDriven.drivenBy).toBe('km');
  });

  it('gives zero used km when the odometer is below the install mileage', () => {
    // Catches: negative wear after an odometer correction.
    const wear = computeWear(makeSpec(), makeInstalled({ installedAtKm: 100000 }), 90000, TODAY);
    expect(wear.kmRatio).toBe(0);
    expect(wear.kmLeft).toBe(50000);
  });

  it('never reports negative km or months left past the limit', () => {
    // Catches: "zostało -3 000 km" on overdue parts.
    const spec = makeSpec({ lifespan: { km: 10000, months: 3 } });
    const wear = computeWear(spec, makeInstalled({ installedAt: '2025-01-01' }), 150000, TODAY);
    expect(wear.ratio).toBeGreaterThan(1);
    expect(wear.kmLeft).toBe(0);
    expect(wear.monthsLeft).toBe(0);
  });

  it('throws when the spec has neither km nor months', () => {
    // Catches: silent 0% wear on broken data.
    const spec = makeSpec({ id: 'broken-spec', lifespan: { km: null, months: null } });
    expect(() => computeWear(spec, makeInstalled(), 100000, TODAY)).toThrow('broken-spec');
  });
});

describe('computeWear to partState at the thresholds', () => {
  // 50000 km lifespan, installed at 100000: 35000 km driven is exactly 0.7, 50000 is exactly 1.0.
  const spec = makeSpec({ criticality: 'important' });
  const installed = makeInstalled({ installedAt: '2026-12-13' });

  it('is dueSoon at a ratio of exactly 0.7 and ok just below', () => {
    // Catches: `>` instead of `>=` at the dueSoon boundary.
    const at = computeWear(spec, installed, 135000, TODAY);
    expect(at.ratio).toBe(0.7);
    expect(partState(at.ratio, spec.criticality)).toBe('dueSoon');
    expect(partState(computeWear(spec, installed, 134999, TODAY).ratio, spec.criticality)).toBe('ok');
  });

  it('is replace at a ratio of exactly 1.0 and dueSoon just below', () => {
    // Catches: `>` instead of `>=` at the replace boundary.
    const at = computeWear(spec, installed, 150000, TODAY);
    expect(at.ratio).toBe(1);
    expect(partState(at.ratio, spec.criticality)).toBe('replace');
    expect(partState(computeWear(spec, installed, 149999, TODAY).ratio, spec.criticality)).toBe('dueSoon');
  });
});

describe('partState', () => {
  it('switches state exactly at the thresholds', () => {
    // Catches: off-by-one thresholds (`>` instead of `>=`), critical not escalated.
    expect(partState(0.0999, 'important')).toBe('new');
    expect(partState(0.1, 'important')).toBe('ok');
    expect(partState(0.6999, 'important')).toBe('ok');
    expect(partState(0.7, 'important')).toBe('dueSoon');
    expect(partState(0.9999, 'important')).toBe('dueSoon');
    expect(partState(1.0, 'important')).toBe('replace');
    expect(partState(1.0, 'comfort')).toBe('replace');
    expect(partState(1.0, 'critical')).toBe('urgent');
    expect(partState(1.8, 'critical')).toBe('urgent');
  });

  it('does not escalate a critical part before the end of its life', () => {
    // Catches: criticality turning dueSoon into urgent.
    expect(partState(0.95, 'critical')).toBe('dueSoon');
  });
});

describe('wearSeries', () => {
  it('returns one point per offset with wear and state at the shifted mileage', () => {
    // Catches: offsets ignored or applied to the install mileage; state computed without criticality.
    const spec = makeSpec({ criticality: 'critical' });
    const installed = makeInstalled({ installedAtKm: 100000 });
    const points = wearSeries(spec, installed, 140000, TODAY, [0, 5000, 10000]);
    expect(points.map((p) => p.offsetKm)).toEqual([0, 5000, 10000]);
    expect(points[0].ratio).toBeCloseTo(0.8);
    expect(points[0].state).toBe('dueSoon');
    expect(points[2].ratio).toBeCloseTo(1.0);
    expect(points[2].state).toBe('urgent');
  });
});

describe('monthsBetween', () => {
  it('equals whole days over 30.4375 across a leap day and month ends', () => {
    // Catches: calendar-month arithmetic drift.
    expect(monthsBetween('2024-02-28', '2024-03-01')).toBeCloseTo(2 / 30.4375, 10);
    expect(monthsBetween('2023-02-28', '2023-03-01')).toBeCloseTo(1 / 30.4375, 10);
    expect(monthsBetween('2026-01-31', '2026-03-01')).toBeCloseTo(29 / 30.4375, 10);
    expect(monthsBetween('2025-12-13', '2026-12-13')).toBeCloseTo(365 / 30.4375, 10);
  });

  it('clamps a future start date to zero', () => {
    // Catches: negative age for a part dated after today.
    expect(monthsBetween('2027-01-01', '2026-12-13')).toBe(0);
  });

  it('throws on a malformed or impossible date', () => {
    // Catches: NaN wear leaking from bad JSON.
    expect(() => monthsBetween('13/12/2026', '2026-12-13')).toThrow();
    expect(() => monthsBetween('2026-02-30', '2026-12-13')).toThrow();
  });
});
