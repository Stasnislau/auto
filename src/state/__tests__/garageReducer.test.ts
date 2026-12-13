import { loadGarage } from '@/data/garage';
import { garageReducer, initialGarageState, type GarageState } from '../garageReducer';

const base: GarageState = {
  garage: loadGarage(), carId: 'oct3-20tdi', mileageOffsetKm: 10000, selectedPartId: 'part-1', inspectMode: '3d', glFailed: false,
};

describe('garageReducer', () => {
  it('switching car drops the selection and the mileage forecast of the previous car', () => {
    const next = garageReducer(base, { type: 'selectCar', carId: 'golf7-14tsi' });
    expect(next.carId).toBe('golf7-14tsi');
    expect(next.selectedPartId).toBeNull();
    expect(next.mileageOffsetKm).toBe(0);
    expect(next.inspectMode).toBe(base.inspectMode);
  });

  it('changing the forecast keeps the selected part', () => {
    const next = garageReducer(base, { type: 'setMileageOffset', offsetKm: 5000 });
    expect(next.mileageOffsetKm).toBe(5000);
    expect(next.selectedPartId).toBe('part-1');
  });

  it('selection can be set and cleared', () => {
    const set = garageReducer(base, { type: 'selectPart', partId: 'part-2' });
    expect(set.selectedPartId).toBe('part-2');
    expect(garageReducer(set, { type: 'selectPart', partId: null }).selectedPartId).toBeNull();
  });

  it('a GL failure forces list mode and remembers the failure', () => {
    const next = garageReducer(base, { type: 'glFailed' });
    expect(next.glFailed).toBe(true);
    expect(next.inspectMode).toBe('list');
  });

  it('choosing 3D after a GL failure retries GL instead of staying failed', () => {
    const failed = garageReducer(base, { type: 'glFailed' });
    const next = garageReducer(failed, { type: 'setInspectMode', mode: '3d' });
    expect(next.glFailed).toBe(false);
    expect(next.inspectMode).toBe('3d');
  });

  it('choosing list after a GL failure keeps the failure flag', () => {
    const failed = garageReducer(base, { type: 'glFailed' });
    const next = garageReducer(failed, { type: 'setInspectMode', mode: 'list' });
    expect(next.glFailed).toBe(true);
    expect(next.inspectMode).toBe('list');
  });

  it('retryGl clears the failure and returns to 3D', () => {
    const next = garageReducer(garageReducer(base, { type: 'glFailed' }), { type: 'retryGl' });
    expect(next.glFailed).toBe(false);
    expect(next.inspectMode).toBe('3d');
  });

  it('starts with the given inspect mode, never an unset one', () => {
    expect(initialGarageState('list', loadGarage()).inspectMode).toBe('list');
    expect(initialGarageState('3d', loadGarage()).inspectMode).toBe('3d');
  });
});
