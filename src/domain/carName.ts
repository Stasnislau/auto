import type { Car } from './types';

function nickname(car: Car): string {
  return car.name?.trim() ?? '';
}

/** The car's title everywhere: the driver's nickname, or make + model when there is none. */
export function carDisplayName(car: Car): string {
  return nickname(car) || `${car.make} ${car.model}`;
}

/** The line under the title: with a nickname it names the real car, without one only the engine. */
export function carSubtitle(car: Car): string {
  return nickname(car) ? `${car.make} ${car.model} ${car.engineLabel}` : car.engineLabel;
}
