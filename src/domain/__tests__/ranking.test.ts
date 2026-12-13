import { attentionParts, pickNextAction, sortByUrgency, summarizeHealth } from '../ranking';
import { nextPartInZone, zoneStates } from '../zones';
import type { Criticality, EvaluatedPart, PartState, PartZone } from '../types';

interface PartOptions {
  id: string;
  state: PartState;
  ratio: number;
  criticality?: Criticality;
  zone?: PartZone;
  partKey?: string;
}

function makePart({ id, state, ratio, criticality = 'important', zone = 'engine', partKey = id }: PartOptions): EvaluatedPart {
  return {
    installed: {
      id,
      carId: 'car-1',
      partSpecId: `spec-${id}`,
      installedAt: '2025-01-01',
      installedAtKm: 0,
      origin: 'replaced',
      source: 'order',
    },
    spec: {
      id: `spec-${id}`,
      carId: 'car-1',
      partKey,
      categoryPl: id,
      lifespan: { km: 1000, months: null },
      criticality,
      priceRangePln: [1, 2],
      autofixerCategoryUrl: null,
    },
    type: { partKey, namePl: id, zone },
    wear: { ratio, kmRatio: ratio, timeRatio: null, drivenBy: 'km', kmLeft: 0, monthsLeft: null },
    state,
  };
}

const ids = (parts: readonly EvaluatedPart[]) => parts.map((p) => p.installed.id);

describe('sortByUrgency', () => {
  it('ranks an urgent critical part above a replace comfort part with higher wear', () => {
    // Catches: sorting by ratio only (Octavia pads vs cabin filter).
    const pads = makePart({ id: 'pads', state: 'urgent', ratio: 1.41, criticality: 'critical' });
    const cabin = makePart({ id: 'cabin', state: 'replace', ratio: 1.77, criticality: 'comfort' });
    expect(ids(sortByUrgency([cabin, pads]))).toEqual(['pads', 'cabin']);
  });

  it('breaks state ties by criticality, then by higher ratio', () => {
    // Catches: missing tie-breakers.
    const comfortHigh = makePart({ id: 'comfortHigh', state: 'dueSoon', ratio: 0.99, criticality: 'comfort' });
    const importantLow = makePart({ id: 'importantLow', state: 'dueSoon', ratio: 0.71, criticality: 'important' });
    const importantHigh = makePart({ id: 'importantHigh', state: 'dueSoon', ratio: 0.9, criticality: 'important' });
    const criticalLow = makePart({ id: 'criticalLow', state: 'dueSoon', ratio: 0.7, criticality: 'critical' });
    expect(ids(sortByUrgency([comfortHigh, importantLow, importantHigh, criticalLow]))).toEqual([
      'criticalLow',
      'importantHigh',
      'importantLow',
      'comfortHigh',
    ]);
  });

  it('is stable on full ties by partKey so order does not flicker', () => {
    // Catches: nondeterministic order of equal parts between renders.
    const b = makePart({ id: 'b', state: 'ok', ratio: 0.5, partKey: 'b-key' });
    const a = makePart({ id: 'a', state: 'ok', ratio: 0.5, partKey: 'a-key' });
    expect(ids(sortByUrgency([b, a]))).toEqual(['a', 'b']);
    expect(ids(sortByUrgency([a, b]))).toEqual(['a', 'b']);
  });

  it('does not mutate its input', () => {
    // Catches: in-place sort corrupting memoised state.
    const low = makePart({ id: 'low', state: 'ok', ratio: 0.3 });
    const high = makePart({ id: 'high', state: 'urgent', ratio: 1.2, criticality: 'critical' });
    const input = [low, high];
    const sorted = sortByUrgency(input);
    expect(ids(input)).toEqual(['low', 'high']);
    expect(sorted).not.toBe(input);
  });
});

describe('pickNextAction', () => {
  it('returns the kind of the most urgent part', () => {
    // Catches: wrong kind mapping for the hero variant.
    const due = makePart({ id: 'due', state: 'dueSoon', ratio: 0.8 });
    const repl = makePart({ id: 'repl', state: 'replace', ratio: 1.1 });
    const action = pickNextAction([due, repl]);
    expect(action.kind).toBe('replace');
    expect(action.part?.installed.id).toBe('repl');
  });

  it('is healthy with the highest-ratio part when everything is ok or new', () => {
    // Catches: hero showing an OK part as "Wkrótce".
    const fresh = makePart({ id: 'fresh', state: 'new', ratio: 0.05 });
    const mid = makePart({ id: 'mid', state: 'ok', ratio: 0.6 });
    const action = pickNextAction([fresh, mid]);
    expect(action.kind).toBe('healthy');
    expect(action.part?.installed.id).toBe('mid');
  });

  it('is healthy with no part for an empty car', () => {
    // Catches: crash on an empty list.
    expect(pickNextAction([])).toEqual({ kind: 'healthy', part: null });
  });
});

describe('summarizeHealth', () => {
  it('is critical when any part is urgent', () => {
    // Catches: overall status ignoring urgent.
    const result = summarizeHealth([
      makePart({ id: 'a', state: 'urgent', ratio: 1.5, criticality: 'critical' }),
      makePart({ id: 'b', state: 'ok', ratio: 0.3 }),
    ]);
    expect(result.overall).toBe('critical');
    expect(result.counts.urgent).toBe(1);
    expect(result.counts.ok).toBe(1);
    expect(result.total).toBe(2);
  });

  it('is attention for dueSoon or replace without urgent, healthy otherwise', () => {
    // Catches: overall status ignoring dueSoon/replace.
    expect(summarizeHealth([makePart({ id: 'a', state: 'dueSoon', ratio: 0.8 })]).overall).toBe('attention');
    expect(summarizeHealth([makePart({ id: 'a', state: 'replace', ratio: 1.2 })]).overall).toBe('attention');
    expect(summarizeHealth([makePart({ id: 'a', state: 'new', ratio: 0.01 })]).overall).toBe('healthy');
    expect(summarizeHealth([]).overall).toBe('healthy');
  });
});

describe('zoneStates', () => {
  it('reports the worst state per zone and omits zones without parts', () => {
    // Catches: 3D marker showing the best instead of the worst part.
    const result = zoneStates([
      makePart({ id: 'a', state: 'ok', ratio: 0.5, zone: 'brakes' }),
      makePart({ id: 'b', state: 'urgent', ratio: 1.4, zone: 'brakes', criticality: 'critical' }),
      makePart({ id: 'c', state: 'new', ratio: 0.02, zone: 'brakes' }),
      makePart({ id: 'd', state: 'dueSoon', ratio: 0.8, zone: 'filters' }),
    ]);
    expect(result).toEqual({ brakes: 'urgent', filters: 'dueSoon' });
  });
});

describe('nextPartInZone', () => {
  const sorted = [
    makePart({ id: 'e1', state: 'replace', ratio: 1.2, zone: 'engine' }),
    makePart({ id: 'b1', state: 'dueSoon', ratio: 0.8, zone: 'brakes' }),
    makePart({ id: 'e2', state: 'dueSoon', ratio: 0.75, zone: 'engine' }),
    makePart({ id: 'e3', state: 'ok', ratio: 0.4, zone: 'engine' }),
  ];

  it('first tap gives the most urgent part of the zone', () => {
    // Catches: first tap landing on a part of another zone or a less urgent part.
    expect(nextPartInZone(sorted, 'engine', null)?.installed.id).toBe('e1');
    expect(nextPartInZone(sorted, 'engine', 'b1')?.installed.id).toBe('e1');
  });

  it('second tap advances within the zone and wraps around', () => {
    // Catches: second tap stuck on the same part, no wrap.
    expect(nextPartInZone(sorted, 'engine', 'e1')?.installed.id).toBe('e2');
    expect(nextPartInZone(sorted, 'engine', 'e2')?.installed.id).toBe('e3');
    expect(nextPartInZone(sorted, 'engine', 'e3')?.installed.id).toBe('e1');
  });

  it('a single-part zone keeps returning that part', () => {
    // Catches: index overflow with one part.
    expect(nextPartInZone(sorted, 'brakes', 'b1')?.installed.id).toBe('b1');
  });

  it('returns null for a zone without parts', () => {
    // Catches: crash on an empty zone.
    expect(nextPartInZone(sorted, 'battery', null)).toBeNull();
  });
});

describe('sortByUrgency final tie-break', () => {
  it('orders equal parts by partKey in code-point order, independent of input order', () => {
    // Catches: locale-dependent or unstable tie-break between Hermes and jest.
    const mk = (partKey: string) => makePart({ id: partKey, state: 'ok', ratio: 0.5, partKey });
    const parts = [mk('b-part'), mk('B-part'), mk('a-part')];
    expect(ids(sortByUrgency(parts))).toEqual(['B-part', 'a-part', 'b-part']);
    expect(ids(sortByUrgency([...parts].reverse()))).toEqual(['B-part', 'a-part', 'b-part']);
  });
});

describe('attentionParts', () => {
  const garage = [
    makePart({ id: 'ok-high', state: 'ok', ratio: 0.7 }),
    makePart({ id: 'soon', state: 'dueSoon', ratio: 0.9, criticality: 'critical' }),
    makePart({ id: 'brand-new', state: 'new', ratio: 0.01 }),
    makePart({ id: 'replace-comfort', state: 'replace', ratio: 1.77, criticality: 'comfort' }),
    makePart({ id: 'urgent-low', state: 'urgent', ratio: 1.1, criticality: 'critical' }),
    makePart({ id: 'urgent-high', state: 'urgent', ratio: 1.41, criticality: 'critical' }),
  ];

  it('lists only urgent, replace and dueSoon parts in urgency order', () => {
    // Catches: healthy parts leaking into the stepper, or a different order than the hero ranking.
    expect(ids(attentionParts(garage))).toEqual(['urgent-high', 'urgent-low', 'replace-comfort', 'soon']);
  });

  it('starts with the part the hero shows today', () => {
    // Catches: the first arrow position disagreeing with pickNextAction.
    expect(attentionParts(garage)[0]).toBe(pickNextAction(garage).part);
  });

  it('is empty when every part is healthy', () => {
    // Catches: the stepper showing a "healthy" closest-to-wear part.
    const healthy = [makePart({ id: 'a', state: 'ok', ratio: 0.8 }), makePart({ id: 'b', state: 'new', ratio: 0 })];
    expect(attentionParts(healthy)).toEqual([]);
  });
});
