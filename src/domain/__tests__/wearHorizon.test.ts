import { wearHorizon } from '../wearHorizon';
import { computeWear } from '../wear';
import type { InstalledPart, PartSpec } from '../types';

const TODAY = '2026-12-13';

function horizon(lifespan: PartSpec['lifespan'], installedAt: string, installedAtKm: number, mileage: number, criticality: PartSpec['criticality'] = 'important') {
  const spec: PartSpec = {
    id: 's', carId: 'c', partKey: 'brake-pads-front', categoryPl: 'Klocki', lifespan,
    criticality, priceRangePln: [1, 2], autofixerCategoryUrl: null,
  };
  const installed: InstalledPart = { id: 'i', carId: 'c', partSpecId: 's', installedAt, installedAtKm, origin: 'replaced', source: 'order' };
  const wear = computeWear(spec, installed, mileage, TODAY);
  return { h: wearHorizon(spec, wear), wear };
}

describe('wearHorizon', () => {
  it('puts the 100% crossing on the first step at or past the km left', () => {
    // Catches: the "wymiana za" annotation pointing at a bar before or long after the real replacement point.
    const { h, wear } = horizon({ km: 30000, months: null }, '2026-12-01', 100000, 120400);
    const left = wear.kmLeft ?? NaN;
    const i = h.crossingIndex;
    expect(i).not.toBeNull();
    if (i === null) return;
    expect(h.points[i].offset).toBeGreaterThanOrEqual(left);
    expect(h.points[i - 1].offset).toBeLessThan(left);
    expect(h.points[i].ratio).toBeGreaterThanOrEqual(1);
    expect(h.points[i - 1].ratio).toBeLessThan(1);
    expect(h.amountToCrossing).toBeCloseTo(left, 6);
  });

  it('shows an exact multiple of the step as crossing on that step, not the next', () => {
    // Catches: float error pushing the crossing one bar too late.
    const { h } = horizon({ km: 10000, months: null }, '2026-12-01', 0, 6000);
    const i = h.crossingIndex;
    expect(i).not.toBeNull();
    if (i === null) return;
    expect(h.points[i].offset).toBe(4000);
  });

  it('starts an overdue part above 100% and keeps climbing', () => {
    // Catches: overdue bars all identical or clamped to 100%.
    const { h, wear } = horizon({ km: 30000, months: null }, '2026-01-01', 100000, 134100);
    expect(wear.ratio).toBeGreaterThan(1);
    expect(h.crossingIndex).toBeNull();
    expect(h.points[0].ratio).toBeGreaterThan(1);
    for (let i = 1; i < h.points.length; i++) expect(h.points[i].ratio).toBeGreaterThan(h.points[i - 1].ratio);
    expect(h.overBy).toBeCloseTo(4100, 5);
  });

  it('scales the steps with the part lifespan', () => {
    // Catches: a fixed step in km regardless of the part (tyres and wipers sharing one axis).
    const short = horizon({ km: 10000, months: null }, '2026-12-01', 0, 4000).h;
    const long = horizon({ km: 100000, months: null }, '2026-12-01', 0, 40000).h;
    expect(long.step).toBeGreaterThan(short.step * 5);
    expect(long.step).toBeLessThan(short.step * 20);
  });

  it('keeps a part just short of its limit from collapsing to a tiny step', () => {
    // Catches: a 10 km step that shows six identical bars.
    const { h } = horizon({ km: 30000, months: null }, '2026-12-01', 100000, 129900);
    expect(h.step).toBeGreaterThanOrEqual(500);
    expect(h.points[5].ratio).toBeGreaterThan(h.points[0].ratio);
  });

  it('runs a time-driven part on months', () => {
    // Catches: a calendar-driven part (battery) plotted in km, where driving does not change its wear.
    const { h } = horizon({ km: null, months: 60 }, '2022-12-13', 0, 50000);
    expect(h.unit).toBe('months');
    expect(h.crossingIndex).not.toBeNull();
    expect(h.points[1].ratio).toBeGreaterThan(h.points[0].ratio);
  });

  it('colours each step by the state the part would be in then', () => {
    // Catches: states taken from today for every bar.
    const { h } = horizon({ km: 30000, months: null }, '2026-12-01', 100000, 100000 + 30000 * 0.4, 'critical');
    expect(h.points[0].state).toBe('ok');
    expect(h.points[5].state).toBe('urgent');
  });
});
