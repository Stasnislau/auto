import { buildChatHistory, normalizeDraft, type AdvisorContent, type ChatEntry } from '../chat';
import { evaluateCar } from '../evaluate';
import { loadGarage } from '../../data/garage';
import { DEMO_TODAY } from '../dates';
import type { Remaining } from '../remaining';
import type { Car, EvaluatedPart, PartState } from '../types';

const garage = loadGarage();

function historyFor(carId: string, extraKm = 0): ChatEntry[] {
  const car = garage.cars.find((c) => c.id === carId);
  if (!car) throw new Error(`no car ${carId}`);
  const parts = evaluateCar(garage, carId, car.mileageKm + extraKm, DEMO_TODAY);
  return buildChatHistory(car, parts);
}

function advisor(history: ChatEntry[]): AdvisorContent[] {
  return history.flatMap((e) => (e.author === 'advisor' ? [e.content] : []));
}

const CAR: Car = {
  id: 'c', make: 'Test', model: 'Car', generation: '', bodyType: 'sedan', engineLabel: '', fuel: 'petrol',
  firstRegistration: '2020-01-01', mileageKm: 100000, mileageAsOf: DEMO_TODAY,
};

function part(id: string, state: PartState, ratio: number, kmLeft: number | null): EvaluatedPart {
  return {
    installed: { id, carId: 'c', partSpecId: id, installedAt: '2020-01-01', installedAtKm: 0, origin: 'factory', source: 'manual' },
    spec: {
      id, carId: 'c', partKey: id, categoryPl: `part-${id}`, lifespan: { km: 40000, months: 36 },
      criticality: 'important', priceRangePln: [1, 2], autofixerCategoryUrl: null,
    },
    type: { partKey: id, namePl: id, zone: 'engine' },
    wear: { ratio, kmRatio: ratio, timeRatio: null, drivenBy: 'km', kmLeft, monthsLeft: null },
    state,
  };
}

describe('buildChatHistory', () => {
  it('leads with the most urgent part even when parts arrive unsorted', () => {
    // Catches: advisor naming the first part in input order instead of the most urgent one.
    const history = buildChatHistory(CAR, [part('calm', 'ok', 0.4, 20000), part('hot', 'urgent', 1.4, 0), part('mid', 'dueSoon', 0.8, 3000)]);
    const urgent = advisor(history).find((c) => c.kind === 'mostUrgent');
    expect(urgent).toMatchObject({ partName: 'part-hot' });
    const next = advisor(history).find((c) => c.kind === 'partStatus');
    expect(next).toMatchObject({ partName: 'part-mid' });
  });

  it('carries the urgent severity for an urgent part and a softer one for a part that is fine', () => {
    // Catches: every part getting the same wording category.
    const hot = advisor(buildChatHistory(CAR, [part('hot', 'urgent', 1.4, 0)])).find((c) => c.kind === 'mostUrgent');
    const calm = advisor(buildChatHistory(CAR, [part('calm', 'ok', 0.4, 20000)])).find((c) => c.kind === 'mostUrgent');
    expect(hot).toMatchObject({ severity: 'urgent', wearRatio: 1.4 });
    expect(calm).toMatchObject({ severity: 'ok' });
  });

  it('quotes how long a fresh part lasts from the spec lifespan', () => {
    // Catches: lifespan answer using remaining life of the installed part instead of the spec.
    const content = advisor(buildChatHistory(CAR, [part('hot', 'urgent', 1.4, 0)])).find((c) => c.kind === 'lifespan');
    expect(content).toEqual({ kind: 'lifespan', partName: 'part-hot', lifespanKm: 40000, lifespanMonths: 36 });
  });

  it('has only the greeting for a car with no parts', () => {
    // Catches: crash on an empty parts list.
    expect(buildChatHistory(CAR, [])).toHaveLength(1);
  });

  it('reports fewer km left when the mileage grows', () => {
    // Catches: advisor numbers frozen at the stored mileage after a car edit.
    const kmLeft = (r: Remaining) => (r.kind === 'left' && r.unit === 'km' ? r.amount : null);
    const left = (h: ChatEntry[]) =>
      advisor(h).flatMap((c) => (c.kind === 'mostUrgent' || c.kind === 'partStatus' ? [kmLeft(c.remaining)] : []));
    const before = historyFor('chr-18h');
    const after = historyFor('chr-18h', 500);
    const b = left(before).find((v): v is number => v !== null && v > 500);
    expect(b).toBeDefined();
    const idx = left(before).indexOf(b ?? -1);
    expect(left(after)[idx]).toBeLessThan(b ?? 0);
  });

  it('gives different advisor content to different cars', () => {
    // Catches: one canned conversation shown for every car.
    const octavia = advisor(historyFor('oct3-20tdi')).filter((c) => c.kind !== 'greeting');
    const golf = advisor(historyFor('golf7-14tsi')).filter((c) => c.kind !== 'greeting');
    expect(octavia).not.toEqual(golf);
  });
});

describe('normalizeDraft', () => {
  it('rejects blank drafts and trims the rest', () => {
    // Catches: sending empty or whitespace-only messages.
    expect(normalizeDraft('   \n ')).toBeNull();
    expect(normalizeDraft('  cześć ')).toBe('cześć');
  });
});
