import { DEMO_TODAY } from '@/domain/dates';
import type { BodyType, Car, Garage, InstalledPart, PartSpec } from '@/domain/types';

export const CUSTOM_CAR_PREFIX = 'custom-';
const EARLIEST_REGISTRATION_YEAR = 1900;

export interface AddCarRequest {
  baseCarId: string;
  name: string;          // optional nickname, '' = none
  bodyType: BodyType;
  firstRegistrationYear: number;
  mileageKm: number;
}

export type AddErrorCode = 'invalid' | 'future';

export interface AddErrors {
  firstRegistrationYear?: AddErrorCode;
  mileageKm?: AddErrorCode;
}

/** The models a new car can be cloned from: the cars that came with the app, not the ones the driver added. */
export function baseModels(garage: Garage): Car[] {
  return garage.cars.filter((car) => !car.id.startsWith(CUSTOM_CAR_PREFIX));
}

function registrationDate(year: number): string {
  return `${String(year).padStart(4, '0')}-01-01`;
}

export function validateAddCar(request: AddCarRequest): AddErrors {
  const errors: AddErrors = {};
  if (!Number.isInteger(request.mileageKm) || request.mileageKm < 0) errors.mileageKm = 'invalid';
  const year = request.firstRegistrationYear;
  if (!Number.isInteger(year) || year < EARLIEST_REGISTRATION_YEAR || year > 9999) {
    errors.firstRegistrationYear = 'invalid';
  } else if (registrationDate(year) > DEMO_TODAY) {
    errors.firstRegistrationYear = 'future';
  }
  return errors;
}

function freshCarId(garage: Garage): string {
  const taken = new Set(garage.cars.map((car) => car.id));
  let n = 1;
  while (taken.has(`${CUSTOM_CAR_PREFIX}${n}`)) n += 1;
  return `${CUSTOM_CAR_PREFIX}${n}`;
}

/**
 * Builds a car from a base model. Every part is cloned from the base model's specs and counts as replaced
 * today at the entered odometer. Returns null when the request is invalid or the base model is unknown.
 */
export function addCar(garage: Garage, request: AddCarRequest): { garage: Garage; carId: string } | null {
  const base = garage.cars.find((car) => car.id === request.baseCarId);
  if (!base) return null;
  if (Object.keys(validateAddCar(request)).length > 0) return null;

  const carId = freshCarId(garage);
  const nickname = request.name.trim();
  const { name: _baseName, ...baseData } = base;
  const car: Car = {
    ...baseData,
    id: carId,
    ...(nickname ? { name: nickname } : {}),
    bodyType: request.bodyType,
    firstRegistration: registrationDate(request.firstRegistrationYear),
    mileageKm: request.mileageKm,
    mileageAsOf: DEMO_TODAY,
  };
  const specs: PartSpec[] = [];
  const installed: InstalledPart[] = [];
  for (const spec of garage.specs.filter((s) => s.carId === base.id)) {
    const specId = `${carId}-${spec.partKey}`;
    specs.push({ ...spec, id: specId, carId });
    installed.push({
      id: `ip-${specId}`,
      carId,
      partSpecId: specId,
      installedAt: DEMO_TODAY,
      installedAtKm: request.mileageKm,
      origin: 'replaced',
      source: 'manual',
    });
  }
  return {
    carId,
    garage: {
      ...garage,
      cars: [...garage.cars, car],
      specs: [...garage.specs, ...specs],
      installed: [...garage.installed, ...installed],
    },
  };
}
