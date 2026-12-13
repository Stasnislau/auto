import { loadGarage } from '../../data/garage';
import { DEMO_TODAY } from '../dates';
import { evaluateCar } from '../evaluate';
import { pickNextAction, sortByUrgency, summarizeHealth } from '../ranking';
import type { EvaluatedPart, Garage } from '../types';

const garage = loadGarage();

const evaluate = (carId: string, offsetKm = 0): EvaluatedPart[] => {
  const car = garage.cars.find((c) => c.id === carId);
  if (!car) throw new Error(`test setup: no car ${carId}`);
  return sortByUrgency(evaluateCar(garage, carId, car.mileageKm + offsetKm, DEMO_TODAY));
};

const stateOf = (parts: EvaluatedPart[], partKey: string) => parts.find((p) => p.spec.partKey === partKey)?.state;

describe('evaluateCar on the real data', () => {
  it('evaluates every demo car without throwing and returns parts', () => {
    // Catches: broken reference after a data edit.
    for (const car of garage.cars) {
      expect(evaluate(car.id).length).toBeGreaterThan(0);
    }
  });

  it('Octavia: urgent brake pads lead, a more worn comfort filter ranks below, overall critical', () => {
    // Catches: data edits silently changing the Octavia demo variant.
    const parts = evaluate('oct3-20tdi');
    const next = pickNextAction(parts);
    expect(next.kind).toBe('urgent');
    expect(next.part?.spec.partKey).toBe('brake-pads-front');
    expect(stateOf(parts, 'cabin-filter')).toBe('replace');
    expect(summarizeHealth(parts).overall).toBe('critical');
  });

  it('Golf: due soon timing belt, nothing to replace, overall attention', () => {
    // Catches: data edits silently changing the Golf demo variant.
    const parts = evaluate('golf7-14tsi');
    const next = pickNextAction(parts);
    expect(next.kind).toBe('dueSoon');
    expect(next.part?.spec.partKey).toBe('timing-belt-kit');
    expect(parts.some((p) => p.state === 'replace' || p.state === 'urgent')).toBe(false);
    expect(summarizeHealth(parts).overall).toBe('attention');
  });

  it('C-HR: healthy with fresh wipers; +5 000 km makes oil, cabin filter and pads due soon', () => {
    // Catches: data edits silently changing the C-HR demo variant or the forecast.
    const now = evaluate('chr-18h');
    expect(summarizeHealth(now).overall).toBe('healthy');
    expect(stateOf(now, 'wipers')).toBe('new');

    const later = evaluate('chr-18h', 5000);
    expect(stateOf(later, 'engine-oil-service')).toBe('dueSoon');
    expect(stateOf(later, 'cabin-filter')).toBe('dueSoon');
    expect(stateOf(later, 'brake-pads-front')).toBe('dueSoon');
  });

  it('Golf at +20 000 km: the hero becomes replace and spark plugs are overdue', () => {
    // Catches: the replace hero variant becoming unreachable.
    const parts = evaluate('golf7-14tsi', 20000);
    expect(pickNextAction(parts).kind).toBe('replace');
    expect(stateOf(parts, 'spark-plugs')).toBe('replace');
  });
});

describe('evaluateCar broken references', () => {
  const base = garage;

  it('throws naming the id when an installed part points to a missing spec', () => {
    // Catches: silent drop of a part.
    const broken: Garage = {
      ...base,
      installed: base.installed.map((i, idx) => (idx === 0 ? { ...i, partSpecId: 'ghost-spec' } : i)),
    };
    const carId = broken.installed[0].carId;
    expect(() => evaluateCar(broken, carId, 100000, DEMO_TODAY)).toThrow('ghost-spec');
  });

  it('throws naming the key when a spec points to a missing part type', () => {
    // Catches: a part rendered without zone or name.
    const carId = base.installed[0].carId;
    const specId = base.installed[0].partSpecId;
    const broken: Garage = {
      ...base,
      specs: base.specs.map((s) => (s.id === specId ? { ...s, partKey: 'ghost-key' } : s)),
    };
    expect(() => evaluateCar(broken, carId, 100000, DEMO_TODAY)).toThrow('ghost-key');
  });

  it('throws when the spec belongs to a different car than the installed part', () => {
    // Catches: car A showing a part whose spec (lifespan, price) was written for car B.
    const carId = base.installed[0].carId;
    const specId = base.installed[0].partSpecId;
    const broken: Garage = {
      ...base,
      specs: base.specs.map((s) => (s.id === specId ? { ...s, carId: 'other-car' } : s)),
    };
    expect(() => evaluateCar(broken, carId, 100000, DEMO_TODAY)).toThrow('other-car');
  });

  it('throws on an unknown car id', () => {
    // Catches: empty list instead of an error for a typo in the car id.
    expect(() => evaluateCar(base, 'no-such-car', 100000, DEMO_TODAY)).toThrow('no-such-car');
  });
});
