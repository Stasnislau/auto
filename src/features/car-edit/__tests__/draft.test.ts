import { toAddRequest, toRequest, type CarDraft } from '../draft';
import { validateAddCar } from '@/state/garageAdd';
import { validateCarEdit } from '@/state/garageEdit';
import { loadGarage } from '@/data/garage';

const draft: CarDraft = {
  name: '',
  mileageKm: '218 400',
  firstRegistration: '8.10.2015',
  engineLabel: '2.0 TDI',
  bodyType: 'sedan',
  parts: { 'ip-oct3-tdi-brake-pads-front': { installedAt: '14.02.2023', installedAtKm: '162000' } },
};

describe('toRequest', () => {
  it('turns typed Polish input into ISO dates and whole kilometres', () => {
    const { car, parts } = toRequest('oct3-20tdi', draft);
    expect(car.mileageKm).toBe(218_400);
    expect(car.firstRegistration).toBe('2015-10-08');
    expect(parts[0]).toEqual({ installedId: 'ip-oct3-tdi-brake-pads-front', installedAt: '2023-02-14', installedAtKm: 162_000 });
  });

  it('carries the typed nickname into the edit request', () => {
    expect(toRequest('oct3-20tdi', { ...draft, name: 'Auto Mamy' }).car.name).toBe('Auto Mamy');
  });

  it.each(['', 'abc', '12.5', '-100', '1e5'])('typed garbage %p in a km field fails validation instead of becoming a number', (text) => {
    const request = toRequest('oct3-20tdi', { ...draft, mileageKm: text });
    expect(validateCarEdit(loadGarage(), request).car.mileageKm).toBe('invalid');
  });

  it('a date typed in the wrong shape is reported, not guessed', () => {
    const request = toRequest('oct3-20tdi', { ...draft, firstRegistration: '2015/10/08' });
    expect(validateCarEdit(loadGarage(), request).car.firstRegistration).toBe('invalid');
  });
});

describe('toAddRequest', () => {
  const typed = { baseCarId: 'golf7-14tsi', name: 'Auto Mamy', bodyType: 'hatchback' as const, firstRegistrationYear: ' 2018 ', mileageKm: '90 000' };

  it('reads a typed year and spaced kilometres into numbers that pass validation', () => {
    const request = toAddRequest(typed);
    expect(request.firstRegistrationYear).toBe(2018);
    expect(request.mileageKm).toBe(90_000);
    expect(validateAddCar(request)).toEqual({});
  });

  it('carries the typed nickname and the chosen body type into the request', () => {
    const request = toAddRequest({ ...typed, bodyType: 'suv' });
    expect([request.name, request.bodyType]).toEqual(['Auto Mamy', 'suv']);
  });

  it.each([['18'], ['2018r'], ['20.18'], ['']])('turns the year %p into something validation rejects', (year) => {
    expect(validateAddCar(toAddRequest({ ...typed, firstRegistrationYear: year })).firstRegistrationYear).toBe('invalid');
  });

  it.each([['9e4'], ['-5'], ['1.5'], ['']])('turns the mileage %p into something validation rejects', (km) => {
    expect(validateAddCar(toAddRequest({ ...typed, mileageKm: km })).mileageKm).toBe('invalid');
  });
});
