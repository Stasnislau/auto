import { loadGarage } from '@/data/garage';
import { modelsFor } from '@/data/partModelCatalog';
import { OTHER_MODEL, toPartDraft, toPartEdit } from '@/features/car-edit/draft';
import type { InstalledPart } from '@/domain/types';
import { partEditRequest, type PartEdit } from '../garageEdit';
import { garageReducer, initialGarageState } from '../garageReducer';

const CAR_ID = 'oct3-20tdi';
const PADS_ID = 'ip-oct3-tdi-brake-pads-front';
const OIL_ID = 'ip-oct3-tdi-engine-oil-service';

const start = initialGarageState('list', loadGarage());
const car = (() => {
  const found = start.garage.cars.find((c) => c.id === CAR_ID);
  if (!found) throw new Error('fixture car missing');
  return found;
})();

function part(state: typeof start, id: string): InstalledPart {
  const found = state.garage.installed.find((p) => p.id === id);
  if (!found) throw new Error(`part ${id} missing`);
  return found;
}

function edit(overrides: Partial<PartEdit> = {}, id = PADS_ID): PartEdit {
  const base = part(start, id);
  return { installedId: id, installedAt: base.installedAt, installedAtKm: base.installedAtKm, ...overrides };
}

const save = (state: typeof start, change: PartEdit) =>
  garageReducer(state, { type: 'editCar', request: partEditRequest(car, change) });

describe('part model through the edit request', () => {
  it('saves a trimmed model and clears it with an empty string', () => {
    const saved = save(start, edit({ model: '  Brembo Premium ' }));
    expect(part(saved, PADS_ID).model).toBe('Brembo Premium');
    const cleared = save(saved, edit({ model: '' }));
    expect(part(cleared, PADS_ID).model).toBeUndefined();
  });

  it('leaves the model alone when the request does not mention it', () => {
    const saved = save(start, edit({ model: 'ATE Ceramic' }));
    const dated = save(saved, edit({ installedAt: '2026-01-10' }));
    expect(part(dated, PADS_ID).model).toBe('ATE Ceramic');
  });

  it('"Inny" with free text saves that text; a catalogue pick saves the catalogue name', () => {
    const catalogue = modelsFor('brake-pads-front');
    const base = part(start, PADS_ID);
    const draft = toPartDraft(base, catalogue);
    const other = save(start, toPartEdit(PADS_ID, { ...draft, modelChoice: OTHER_MODEL, customModel: ' Ferodo Premier ' }));
    expect(part(other, PADS_ID).model).toBe('Ferodo Premier');
    const picked = save(start, toPartEdit(PADS_ID, { ...draft, modelChoice: catalogue[0] }));
    expect(part(picked, PADS_ID).model).toBe(catalogue[0]);
  });

  it('reopening a part with a model outside the catalogue shows "Inny" with that text', () => {
    const custom = { ...part(start, PADS_ID), model: 'Ferodo Premier' };
    const draft = toPartDraft(custom, modelsFor('brake-pads-front'));
    expect([draft.modelChoice, draft.customModel]).toEqual([OTHER_MODEL, 'Ferodo Premier']);
  });
});

describe('part edit safety', () => {
  it('rejects a replacement km above the car mileage and changes nothing', () => {
    const next = save(start, edit({ installedAtKm: car.mileageKm + 1, model: 'ATE Ceramic' }));
    expect(next).toBe(start);
  });

  it('editing one part does not touch another', () => {
    const oilBefore = part(start, OIL_ID);
    const next = save(start, edit({ installedAt: '2026-02-01', model: 'ATE Ceramic' }));
    expect(part(next, OIL_ID)).toEqual(oilBefore);
    expect(part(next, PADS_ID).installedAt).toBe('2026-02-01');
  });
});
