import { DEMO_TODAY, monthsBetween } from '@/domain/dates';
import type { BodyType, Car, Garage, ISODate } from '@/domain/types';

export interface CarEdit {
  name: string;           // '' removes the nickname
  mileageKm: number;
  firstRegistration: ISODate;
  engineLabel: string;
  bodyType: BodyType;
}

export interface PartEdit {
  installedId: string;
  installedAt: ISODate;
  installedAtKm: number;
  model?: string;         // undefined leaves it as is, '' clears it, text is trimmed and saved
}

export interface CarEditRequest {
  carId: string;
  car: CarEdit;
  parts: PartEdit[];
}

export type EditErrorCode = 'invalid' | 'future' | 'belowInstallKm' | 'aboveMileage';

export interface EditErrors {
  car: Partial<Record<'mileageKm' | 'firstRegistration' | 'engineLabel', EditErrorCode>>;
  parts: Record<string, Partial<Record<'installedAt' | 'installedAtKm', EditErrorCode>>>;
}

export function isValidDate(value: string): boolean {
  try {
    monthsBetween(value, value);
    return true;
  } catch {
    return false;
  }
}

function isKm(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}

function dateError(value: string): EditErrorCode | null {
  if (!isValidDate(value)) return 'invalid';
  return value > DEMO_TODAY ? 'future' : null;
}

/** Part values for "replaced today": today's date at the car's current odometer. */
export function replacedToday(mileageKm: number): Pick<PartEdit, 'installedAt' | 'installedAtKm'> {
  return { installedAt: DEMO_TODAY, installedAtKm: mileageKm };
}

/** Parts of the car as they would be after the edit: request values win, the rest come from the garage. */
function effectiveParts(garage: Garage, request: CarEditRequest): PartEdit[] {
  const edits = new Map(request.parts.map((part) => [part.installedId, part]));
  return garage.installed
    .filter((part) => part.carId === request.carId)
    .map((part) => edits.get(part.id) ?? { installedId: part.id, installedAt: part.installedAt, installedAtKm: part.installedAtKm });
}

export function validateCarEdit(garage: Garage, request: CarEditRequest): EditErrors {
  const { car } = request;
  const parts = effectiveParts(garage, request);
  const errors: EditErrors = { car: {}, parts: {} };

  const mileageValid = isKm(car.mileageKm);
  if (!mileageValid) errors.car.mileageKm = 'invalid';
  const registrationError = dateError(car.firstRegistration);
  if (registrationError) errors.car.firstRegistration = registrationError;
  if (car.engineLabel.trim().length === 0) errors.car.engineLabel = 'invalid';

  for (const part of parts) {
    const own: EditErrors['parts'][string] = {};
    const atError = dateError(part.installedAt);
    if (atError) own.installedAt = atError;
    if (!isKm(part.installedAtKm)) own.installedAtKm = 'invalid';
    else if (mileageValid && part.installedAtKm > car.mileageKm) own.installedAtKm = 'aboveMileage';
    if (Object.keys(own).length > 0) errors.parts[part.installedId] = own;
  }
  if (mileageValid) {
    const highestInstallKm = Math.max(0, ...parts.filter((p) => isKm(p.installedAtKm)).map((p) => p.installedAtKm));
    if (car.mileageKm < highestInstallKm) errors.car.mileageKm = 'belowInstallKm';
  }
  return errors;
}

/** An edit request that changes one part and leaves every car field as it is. */
export function partEditRequest(car: Car, part: PartEdit): CarEditRequest {
  const { mileageKm, firstRegistration, engineLabel, bodyType } = car;
  return { carId: car.id, car: { name: car.name ?? '', mileageKm, firstRegistration, engineLabel, bodyType }, parts: [part] };
}

export function hasErrors(errors: EditErrors): boolean {
  return Object.keys(errors.car).length > 0 || Object.keys(errors.parts).length > 0;
}

/** Returns a new garage, or null when the request is invalid or names an unknown car or part. */
export function applyCarEdit(garage: Garage, request: CarEditRequest): Garage | null {
  const existing = garage.cars.find((car) => car.id === request.carId);
  if (!existing) return null;
  const owned = new Set(garage.installed.filter((p) => p.carId === request.carId).map((p) => p.id));
  if (request.parts.some((part) => !owned.has(part.installedId))) return null;
  if (hasErrors(validateCarEdit(garage, request))) return null;

  const { name: _oldName, ...rest } = existing;
  const nickname = request.car.name.trim();
  const edited: Car = {
    ...rest,
    ...(nickname ? { name: nickname } : {}),
    mileageKm: request.car.mileageKm,
    mileageAsOf: DEMO_TODAY,
    firstRegistration: request.car.firstRegistration,
    engineLabel: request.car.engineLabel.trim(),
    bodyType: request.car.bodyType,
  };
  const byId = new Map(request.parts.map((part) => [part.installedId, part]));
  return {
    ...garage,
    cars: garage.cars.map((car) => (car.id === edited.id ? edited : car)),
    installed: garage.installed.map((part) => {
      const edit = byId.get(part.id);
      if (!edit) return part;
      const { model: oldModel, ...rest } = part;
      const model = edit.model === undefined ? oldModel : edit.model.trim() || undefined;
      const changed = edit.installedAt !== part.installedAt || edit.installedAtKm !== part.installedAtKm || model !== oldModel;
      return changed
        ? { ...rest, installedAt: edit.installedAt, installedAtKm: edit.installedAtKm, ...(model ? { model } : {}), source: 'manual' as const }
        : part;
    }),
  };
}
