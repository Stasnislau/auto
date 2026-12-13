import type { Car } from '../types';
import { carDisplayName, carSubtitle } from '../carName';

const car: Car = {
  id: 'c', make: 'Skoda', model: 'Octavia', generation: 'III', bodyType: 'sedan', engineLabel: '2.0 TDI',
  fuel: 'diesel', firstRegistration: '2015-10-08', mileageKm: 1, mileageAsOf: '2026-12-13',
};

describe('carDisplayName', () => {
  it('shows the nickname when there is one', () => {
    expect(carDisplayName({ ...car, name: 'Auto Mamy' })).toBe('Auto Mamy');
  });

  it.each([[undefined], [''], ['   ']])('falls back to make and model when the name is %p', (name) => {
    expect(carDisplayName({ ...car, name })).toBe('Skoda Octavia');
  });
});

describe('carSubtitle', () => {
  it('names the real car and engine under a nickname, only the engine without one', () => {
    expect(carSubtitle({ ...car, name: 'Auto Mamy' })).toBe('Skoda Octavia 2.0 TDI');
    expect(carSubtitle(car)).toBe('2.0 TDI');
  });
});
