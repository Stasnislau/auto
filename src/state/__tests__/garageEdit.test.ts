import { loadGarage } from '@/data/garage';
import { DEMO_TODAY } from '@/domain/dates';
import { evaluateCar } from '@/domain/evaluate';
import { garageReducer, initialGarageState } from '../garageReducer';
import { replacedToday, validateCarEdit, type CarEditRequest } from '../garageEdit';

const CAR_ID = 'oct3-20tdi';
// Front brake pads: 40 000 km lifespan, km only, critical, installed at 162 000 km.
const PADS_ID = 'ip-oct3-tdi-brake-pads-front';
const OIL_ID = 'ip-oct3-tdi-engine-oil-service';
const MILEAGE = 218_400;

const start = initialGarageState('list', loadGarage());

function request(overrides: Partial<CarEditRequest['car']> = {}, parts: CarEditRequest['parts'] = []): CarEditRequest {
  const car = start.garage.cars.find((c) => c.id === CAR_ID);
  if (!car) throw new Error('fixture car missing');
  const { mileageKm, firstRegistration, engineLabel, bodyType } = car;
  return { carId: CAR_ID, car: { name: car.name ?? '', mileageKm, firstRegistration, engineLabel, bodyType, ...overrides }, parts };
}

function padsRatio(state: typeof start): number {
  const car = state.garage.cars.find((c) => c.id === CAR_ID);
  if (!car) throw new Error('car missing');
  const pads = evaluateCar(state.garage, CAR_ID, car.mileageKm, DEMO_TODAY).find((p) => p.installed.id === PADS_ID);
  if (!pads) throw new Error('pads missing');
  return pads.wear.ratio;
}

describe('editCar', () => {
  it('a higher odometer raises wear of a km-based part (68 000 / 40 000 = 1.7)', () => {
    expect(padsRatio(start)).toBeCloseTo(56_400 / 40_000);
    const next = garageReducer(start, { type: 'editCar', request: request({ mileageKm: 230_000 }) });
    expect(padsRatio(next)).toBeCloseTo(1.7);
  });

  it('"replaced today" resets that part to new and leaves the other parts alone', () => {
    const oilBefore = evaluateCar(start.garage, CAR_ID, MILEAGE, DEMO_TODAY).find((p) => p.installed.id === OIL_ID);
    const next = garageReducer(start, {
      type: 'editCar',
      request: request({}, [{ installedId: PADS_ID, ...replacedToday(MILEAGE) }]),
    });
    const after = evaluateCar(next.garage, CAR_ID, MILEAGE, DEMO_TODAY);
    const pads = after.find((p) => p.installed.id === PADS_ID);
    expect(pads?.wear.ratio).toBe(0);
    expect(pads?.state).toBe('new');
    expect(after.find((p) => p.installed.id === OIL_ID)?.wear.ratio).toBe(oilBefore?.wear.ratio);
  });

  it('a reinstall date and km move the wear baseline of the part', () => {
    // installed at 200 000 km: (218 400 - 200 000) / 40 000 = 0.46
    const next = garageReducer(start, {
      type: 'editCar',
      request: request({}, [{ installedId: PADS_ID, installedAt: '2026-01-10', installedAtKm: 200_000 }]),
    });
    expect(padsRatio(next)).toBeCloseTo(0.46);
  });

  it('changes the body type of the edited car only', () => {
    const next = garageReducer(start, { type: 'editCar', request: request({ bodyType: 'suv' }) });
    expect(next.garage.cars.find((c) => c.id === CAR_ID)?.bodyType).toBe('suv');
    expect(next.garage.cars.find((c) => c.id === 'golf7-14tsi')?.bodyType).toBe('hatchback');
  });

  it('renaming the car changes the nickname and leaves wear and every part untouched; a blank name removes it', () => {
    const before = evaluateCar(start.garage, CAR_ID, MILEAGE, DEMO_TODAY);
    const named = garageReducer(start, { type: 'editCar', request: request({ name: '  Auto Mamy ' }) });
    expect(named.garage.cars.find((c) => c.id === CAR_ID)?.name).toBe('Auto Mamy');
    expect(named.garage.installed).toEqual(start.garage.installed);
    expect(evaluateCar(named.garage, CAR_ID, MILEAGE, DEMO_TODAY)).toEqual(before);
    const cleared = garageReducer(named, { type: 'editCar', request: request({ name: '   ' }) });
    expect(cleared.garage.cars.find((c) => c.id === CAR_ID)?.name).toBeUndefined();
  });

  it('accepts a mileage equal to the highest install km (wipers, 214 000)', () => {
    const next = garageReducer(start, { type: 'editCar', request: request({ mileageKm: 214_000 }) });
    expect(next).not.toBe(start);
  });

  it.each([
    ['mileage below a part install km', request({ mileageKm: 213_999 })],
    ['mileage not a number', request({ mileageKm: Number.NaN })],
    ['negative mileage', request({ mileageKm: -1 })],
    ['fractional mileage', request({ mileageKm: 220_000.5 })],
    ['first registration in the future', request({ firstRegistration: '2026-12-14' })],
    ['first registration not a real date', request({ firstRegistration: '2026-02-30' })],
    ['empty engine label', request({ engineLabel: '   ' })],
    ['part installed in the future', request({}, [{ installedId: PADS_ID, installedAt: '2026-12-14', installedAtKm: 200_000 }])],
    ['part installed above the car mileage', request({}, [{ installedId: PADS_ID, installedAt: '2026-01-10', installedAtKm: MILEAGE + 1 }])],
    ['a part of another car', request({}, [{ installedId: 'ip-golf7-tsi-brake-pads-front', installedAt: '2026-01-10', installedAtKm: 100 }])],
    ['unknown car', { ...request(), carId: 'nope' }],
  ])('rejects: %s, state untouched', (_name, bad) => {
    expect(garageReducer(start, { type: 'editCar', request: bad })).toBe(start);
  });

  it('is atomic: a valid car change is not applied when a part in the same save is invalid', () => {
    const bad = request({ bodyType: 'suv' }, [{ installedId: PADS_ID, installedAt: '2999-01-01', installedAtKm: 1 }]);
    const next = garageReducer(start, { type: 'editCar', request: bad });
    expect(next.garage.cars.find((c) => c.id === CAR_ID)?.bodyType).toBe('sedan');
  });
});

describe('validateCarEdit codes', () => {
  it('names the failing field with a machine code', () => {
    const errors = validateCarEdit(start.garage, request({ mileageKm: 100_000 }, [
      { installedId: PADS_ID, installedAt: '2030-01-01', installedAtKm: 150_000 },
    ]));
    expect(errors.car.mileageKm).toBe('belowInstallKm');
    expect(errors.parts[PADS_ID]).toEqual({ installedAt: 'future', installedAtKm: 'aboveMileage' });
  });
});
