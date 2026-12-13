import { loadGarage } from '@/data/garage';
import { DEMO_TODAY } from '@/domain/dates';
import { evaluateCar } from '@/domain/evaluate';
import { garageReducer, initialGarageState } from '../garageReducer';
import { addCar, validateAddCar, type AddCarRequest } from '../garageAdd';
import type { CarEditRequest } from '../garageEdit';

const BASE_ID = 'golf7-14tsi';
const start = initialGarageState('list', loadGarage());

function request(overrides: Partial<AddCarRequest> = {}): AddCarRequest {
  return { baseCarId: BASE_ID, name: 'Auto Mamy', bodyType: 'suv', firstRegistrationYear: 2018, mileageKm: 90_000, ...overrides };
}

function editRequest(carId: string): CarEditRequest {
  const car = start.garage.cars.find((c) => c.id === carId);
  if (!car) throw new Error('fixture car missing');
  const { mileageKm, firstRegistration, engineLabel, bodyType } = car;
  return { carId, car: { name: car.name ?? '', mileageKm, firstRegistration, engineLabel, bodyType }, parts: [] };
}

function addedCarId(state: typeof start): string {
  const added = state.garage.cars.find((car) => !start.garage.cars.some((c) => c.id === car.id));
  if (!added) throw new Error('no car was added');
  return added.id;
}

describe('addCar', () => {
  it('every cloned part starts as new at the entered mileage and the demo date, and is marked manual', () => {
    const next = garageReducer(start, { type: 'addCar', request: request() });
    const id = addedCarId(next);
    const parts = evaluateCar(next.garage, id, 90_000, DEMO_TODAY);
    const baseSpecs = start.garage.specs.filter((s) => s.carId === BASE_ID);
    expect(parts).toHaveLength(baseSpecs.length);
    for (const part of parts) {
      expect(part.state).toBe('new');
      expect(part.installed.installedAtKm).toBe(90_000);
      expect(part.installed.installedAt).toBe(DEMO_TODAY);
      expect(part.installed.source).toBe('manual');
    }
  });

  it('clones the base model specs and leaves the base car and the other cars untouched', () => {
    const next = garageReducer(start, { type: 'addCar', request: request() });
    const id = addedCarId(next);
    const baseSpecs = start.garage.specs.filter((s) => s.carId === BASE_ID);
    const cloned = next.garage.specs.filter((s) => s.carId === id);
    expect(cloned.map((s) => [s.partKey, s.lifespan, s.criticality])).toEqual(
      baseSpecs.map((s) => [s.partKey, s.lifespan, s.criticality]),
    );
    expect(next.garage.specs.filter((s) => s.carId === BASE_ID)).toEqual(baseSpecs);
    expect(next.garage.installed.filter((p) => p.carId !== id)).toEqual(start.garage.installed);
  });

  it('selects the new car, drops the part selection and the mileage forecast', () => {
    const dirty = { ...start, selectedPartId: 'x', mileageOffsetKm: 5000 };
    const next = garageReducer(dirty, { type: 'addCar', request: request() });
    expect(next.carId).toBe(addedCarId(next));
    expect(next.selectedPartId).toBeNull();
    expect(next.mileageOffsetKm).toBe(0);
  });

  it('keeps the nickname apart from make, model and generation, which stay the base car\'s', () => {
    const next = garageReducer(start, { type: 'addCar', request: request({ name: '  Auto Mamy ' }) });
    const car = next.garage.cars.find((c) => c.id === addedCarId(next));
    const base = start.garage.cars.find((c) => c.id === BASE_ID);
    expect(car?.name).toBe('Auto Mamy');
    expect([car?.make, car?.model, car?.generation]).toEqual([base?.make, base?.model, base?.generation]);
    expect(car?.mileageKm).toBe(90_000);
    expect(car?.firstRegistration.startsWith('2018')).toBe(true);
  });

  it('a car added without a nickname has none; the nickname of the base car is not inherited', () => {
    const named = garageReducer(start, { type: 'editCar', request: { ...editRequest(BASE_ID), car: { ...editRequest(BASE_ID).car, name: 'Bazowe' } } });
    const next = garageReducer(named, { type: 'addCar', request: request({ name: '   ' }) });
    const car = next.garage.cars.find((c) => c.id === addedCarId(next));
    expect(car?.name).toBeUndefined();
  });

  it('keeps the chosen body type while specs, engine and fuel come from the base model', () => {
    const base = start.garage.cars.find((c) => c.id === BASE_ID);
    expect(base?.bodyType).not.toBe('suv');
    const next = garageReducer(start, { type: 'addCar', request: request({ bodyType: 'suv' }) });
    const id = addedCarId(next);
    const car = next.garage.cars.find((c) => c.id === id);
    expect(car?.bodyType).toBe('suv');
    expect([car?.engineLabel, car?.fuel]).toEqual([base?.engineLabel, base?.fuel]);
    const baseSpecs = start.garage.specs.filter((s) => s.carId === BASE_ID);
    const clonedSpecs = next.garage.specs.filter((s) => s.carId === id);
    expect(clonedSpecs.map(({ partKey, lifespan }) => ({ partKey, lifespan })))
      .toEqual(baseSpecs.map(({ partKey, lifespan }) => ({ partKey, lifespan })));
  });

  it('two added cars get different ids and do not share part ids', () => {
    const once = garageReducer(start, { type: 'addCar', request: request() });
    const twice = garageReducer(once, { type: 'addCar', request: request({ name: 'Drugie' }) });
    const ids = twice.garage.cars.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(twice.garage.installed.map((p) => p.id)).size).toBe(twice.garage.installed.length);
    expect(new Set(twice.garage.specs.map((s) => s.id)).size).toBe(twice.garage.specs.length);
    expect(twice.carId).not.toBe(once.carId);
  });

  const invalid: [string, Partial<AddCarRequest>][] = [
    ['NaN mileage', { mileageKm: Number.NaN }],
    ['negative mileage', { mileageKm: -1 }],
    ['fractional mileage', { mileageKm: 10.5 }],
    ['year in the future', { firstRegistrationYear: 2027 }],
    ['implausibly early year', { firstRegistrationYear: 18 }],
    ['non-integer year', { firstRegistrationYear: 2018.5 }],
    ['unknown base model', { baseCarId: 'nope' }],
  ];
  it.each(invalid)('rejects %s and returns the very same state', (_label, overrides) => {
    expect(garageReducer(start, { type: 'addCar', request: request(overrides) })).toBe(start);
  });

  it('accepts zero mileage and the current year (boundaries)', () => {
    const next = garageReducer(start, { type: 'addCar', request: request({ mileageKm: 0, firstRegistrationYear: 2026 }) });
    expect(next).not.toBe(start);
  });

  it('reports which field is wrong, by code', () => {
    const errors = validateAddCar(request({ mileageKm: -5, firstRegistrationYear: 2099 }));
    expect(errors).toEqual({ mileageKm: 'invalid', firstRegistrationYear: 'future' });
  });

  it('wear of the new car recomputes when its mileage is edited later', () => {
    const added = garageReducer(start, { type: 'addCar', request: request() });
    const id = addedCarId(added);
    const car = added.garage.cars.find((c) => c.id === id);
    if (!car) throw new Error('car missing');
    const edit: CarEditRequest = {
      carId: id,
      car: { name: car.name ?? '', mileageKm: 90_000 + 40_000, firstRegistration: car.firstRegistration, engineLabel: car.engineLabel, bodyType: car.bodyType },
      parts: [],
    };
    const edited = garageReducer(added, { type: 'editCar', request: edit });
    expect(edited).not.toBe(added);
    const pads = evaluateCar(edited.garage, id, 130_000, DEMO_TODAY).find((p) => p.type.partKey === 'brake-pads-front');
    const spec = edited.garage.specs.find((s) => s.carId === id && s.partKey === 'brake-pads-front');
    if (!pads || !spec?.lifespan.km) throw new Error('km based pads expected');
    expect(pads.wear.kmRatio).toBeCloseTo(40_000 / spec.lifespan.km);
    expect(pads.state).not.toBe('new');
  });

  it('addCar builder returns the garage with the new car id, or null', () => {
    const built = addCar(start.garage, request());
    expect(built?.garage.cars).toHaveLength(start.garage.cars.length + 1);
    expect(built?.carId).toBe(built?.garage.cars[built.garage.cars.length - 1].id);
    expect(addCar(start.garage, request({ mileageKm: -1 }))).toBeNull();
  });
});
