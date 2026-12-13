import { OTHER_CHOICE } from '@/components/catalogChoice';
import { formatDate } from '@/copy/pl';
import type { BodyType, Car, EvaluatedPart, InstalledPart } from '@/domain/types';
import type { AddCarRequest } from '@/state/garageAdd';
import type { CarEditRequest, EditErrorCode, PartEdit } from '@/state/garageEdit';

export interface CarPartDraft {
  installedAt: string;     // DD.MM.RRRR as typed
  installedAtKm: string;
}

export interface CarDraft {
  name: string;
  mileageKm: string;
  firstRegistration: string;
  engineLabel: string;
  bodyType: BodyType;
  parts: Record<string, CarPartDraft>;   // by installed part id
}

export function toDraft(car: Car, mileageKm: number, parts: EvaluatedPart[]): CarDraft {
  return {
    name: car.name ?? '',
    mileageKm: String(mileageKm),
    firstRegistration: formatDate(car.firstRegistration),
    engineLabel: car.engineLabel,
    bodyType: car.bodyType,
    parts: Object.fromEntries(parts.map(({ installed }) => [
      installed.id,
      { installedAt: formatDate(installed.installedAt), installedAtKm: String(installed.installedAtKm) },
    ])),
  };
}

/** '218 400' -> 218400; anything that is not a whole number -> NaN, which validation rejects. */
export function parseKm(text: string): number {
  const compact = text.replace(/\s/g, '');
  return /^\d+$/.test(compact) ? Number(compact) : Number.NaN;
}

/** '13.12.2026' -> '2026-12-13'; other input is passed through so validation reports it. */
export function parseDate(text: string): string {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text.trim());
  if (!match) return text.trim();
  return `${match[3]}-${match[2].padStart(2, '0')}-${match[1].padStart(2, '0')}`;
}

export function toRequest(carId: string, draft: CarDraft): CarEditRequest {
  return {
    carId,
    car: {
      name: draft.name,
      mileageKm: parseKm(draft.mileageKm),
      firstRegistration: parseDate(draft.firstRegistration),
      engineLabel: draft.engineLabel,
      bodyType: draft.bodyType,
    },
    parts: Object.entries(draft.parts).map(([installedId, part]) => ({
      installedId,
      installedAt: parseDate(part.installedAt),
      installedAtKm: parseKm(part.installedAtKm),
    })),
  };
}

export type FieldKind = 'km' | 'date' | 'engine';

/** Maps a validation code to the Polish error key, depending on what kind of field it sits on. */
export function errorKey(code: EditErrorCode, kind: FieldKind): 'number' | 'date' | 'future' | 'engine' | 'belowInstallKm' | 'aboveMileage' {
  if (code === 'invalid') return kind === 'km' ? 'number' : kind === 'date' ? 'date' : 'engine';
  return code;
}

export interface AddCarDraft {
  baseCarId: string;
  name: string;
  bodyType: BodyType;
  firstRegistrationYear: string;
  mileageKm: string;
}

/** '2018' -> 2018; anything else -> NaN, which validation rejects. */
function parseYear(text: string): number {
  const compact = text.trim();
  return /^\d{4}$/.test(compact) ? Number(compact) : Number.NaN;
}

export function toAddRequest(draft: AddCarDraft): AddCarRequest {
  return {
    baseCarId: draft.baseCarId,
    name: draft.name,
    bodyType: draft.bodyType,
    firstRegistrationYear: parseYear(draft.firstRegistrationYear),
    mileageKm: parseKm(draft.mileageKm),
  };
}


export const OTHER_MODEL = OTHER_CHOICE;

export interface PartDraft {
  installedAt: string;     // DD.MM.RRRR as typed
  installedAtKm: string;
  modelChoice: string;     // '', a catalogue name or OTHER_MODEL
  customModel: string;
}

export function toPartDraft(installed: InstalledPart, catalogue: string[]): PartDraft {
  const model = installed.model ?? '';
  const known = model === '' || catalogue.includes(model);
  return {
    installedAt: formatDate(installed.installedAt),
    installedAtKm: String(installed.installedAtKm),
    modelChoice: known ? model : OTHER_MODEL,
    customModel: known ? '' : model,
  };
}

export function toPartEdit(installedId: string, draft: PartDraft): PartEdit {
  return {
    installedId,
    installedAt: parseDate(draft.installedAt),
    installedAtKm: parseKm(draft.installedAtKm),
    model: draft.modelChoice === OTHER_MODEL ? draft.customModel : draft.modelChoice,
  };
}
