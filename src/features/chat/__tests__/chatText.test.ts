import { buildChatHistory } from '@/domain/chat';
import { remaining } from '@/domain/remaining';
import { formatRemaining } from '@/copy/pl';
import { entryText } from '../chatText';
import type { Car, EvaluatedPart } from '@/domain/types';

const CAR: Car = {
  id: 'c', make: 'Test', model: 'Car', generation: '', bodyType: 'sedan', engineLabel: '', fuel: 'petrol',
  firstRegistration: '2020-01-01', mileageKm: 100000, mileageAsOf: '2026-12-13',
};

// Time-driven part: wear is driven by age, but km are still "left" on the other axis (30 000 km).
const timeDriven: EvaluatedPart = {
  installed: { id: 'i', carId: 'c', partSpecId: 's', installedAt: '2025-12-13', installedAtKm: 90000, origin: 'factory', source: 'manual' },
  spec: {
    id: 's', carId: 'c', partKey: 'battery', categoryPl: 'Akumulator', lifespan: { km: 100000, months: 48 },
    criticality: 'important', priceRangePln: [1, 2], autofixerCategoryUrl: null,
  },
  type: { partKey: 'battery', namePl: 'Akumulator', zone: 'battery' },
  wear: { ratio: 0.8, kmRatio: 0.1, timeRatio: 0.8, drivenBy: 'time', kmLeft: 90000, monthsLeft: 9.6 },
  state: 'dueSoon',
};

describe('chat remaining life', () => {
  it('quotes the same remaining text as the parts list, on the axis that drives wear', () => {
    // Catches: chat printing raw kmLeft (90 000 km) for a time-driven part while the list shows months.
    const entry = buildChatHistory(CAR, [timeDriven]).find((e) => e.author === 'advisor' && e.content.kind === 'mostUrgent');
    if (!entry) throw new Error('no advisor status entry');
    const text = entryText(entry);
    expect(text).toContain(formatRemaining(remaining(timeDriven)));
    expect(text).not.toContain('90');
  });
});
