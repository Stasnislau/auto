import type {
  BodyType, Car, Criticality, Garage, InstalledPart, Lifespan, PartSpec, PartType, PartZone, Tip,
} from '../domain/types';
import carsJson from './cars.json';
import installedJson from './installed-parts.json';
import partTypesJson from './part-types.json';
import specsJson from './part-specs.json';
import tipsJson from './tips.json';

const BODY_TYPE_VALUES: readonly BodyType[] = ['hatchback', 'sedan', 'suv'];
const CRITICALITY_VALUES: readonly Criticality[] = ['critical', 'important', 'comfort'];
const ZONE_VALUES: readonly PartZone[] = ['wheels', 'brakes', 'engine', 'filters', 'battery', 'wipers', 'suspension'];
const FUEL_VALUES: readonly Car['fuel'][] = ['diesel', 'petrol', 'hybrid'];
const ORIGIN_VALUES: readonly InstalledPart['origin'][] = ['factory', 'replaced'];
const SOURCE_VALUES: readonly InstalledPart['source'][] = ['order', 'manual'];

type Row = Record<string, unknown>;

function isRow(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function oneOf<T extends string>(values: readonly T[], value: unknown): value is T {
  return values.some((candidate) => candidate === value);
}

function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function bad(file: string, index: number, field: string, value?: unknown): Error {
  return new Error(`Invalid ${file}[${index}].${field}: got ${JSON.stringify(value) ?? 'undefined'}`);
}

function assertUniqueIds<T extends { id: string }>(file: string, items: readonly T[]): void {
  const seen = new Set<string>();
  items.forEach((item, index) => {
    if (seen.has(item.id)) throw bad(file, index, 'id', item.id);
    seen.add(item.id);
  });
}

function rows(file: string, raw: unknown): Row[] {
  if (!Array.isArray(raw)) throw new Error(`Invalid ${file}`);
  return raw.map((item, index) => {
    if (!isRow(item)) throw bad(file, index, 'row', item);
    return item;
  });
}

function parseLifespan(file: string, index: number, raw: unknown): Lifespan {
  if (!isRow(raw)) throw bad(file, index, 'lifespan', raw);
  const { km, months } = raw;
  if (km !== null && !(isFiniteNumber(km) && km > 0)) throw bad(file, index, 'lifespan.km', km);
  if (months !== null && !(isFiniteNumber(months) && months > 0)) throw bad(file, index, 'lifespan.months', months);
  if (km === null && months === null) throw bad(file, index, 'lifespan', raw);
  return { km, months };
}

function parsePriceRange(file: string, index: number, raw: unknown): [number, number] {
  if (!Array.isArray(raw) || raw.length !== 2) throw bad(file, index, 'priceRangePln', raw);
  const [low, high] = raw;
  if (!isFiniteNumber(low) || !isFiniteNumber(high) || low > high) throw bad(file, index, 'priceRangePln', raw);
  return [low, high];
}

function parseCars(raw: unknown): Car[] {
  const cars = rows('cars', raw).map((r, i) => {
    const { id, make, model, generation, bodyType, engineLabel, fuel, firstRegistration, mileageKm, mileageAsOf } = r;
    if (!isNonEmptyString(id)) throw bad('cars', i, 'id', id);
    if (!isNonEmptyString(make)) throw bad('cars', i, 'make', make);
    if (!isNonEmptyString(model)) throw bad('cars', i, 'model', model);
    if (!isNonEmptyString(generation)) throw bad('cars', i, 'generation', generation);
    if (!oneOf(BODY_TYPE_VALUES, bodyType)) throw bad('cars', i, 'bodyType', bodyType);
    if (!isNonEmptyString(engineLabel)) throw bad('cars', i, 'engineLabel', engineLabel);
    if (!oneOf(FUEL_VALUES, fuel)) throw bad('cars', i, 'fuel', fuel);
    if (!isIsoDate(firstRegistration)) throw bad('cars', i, 'firstRegistration', firstRegistration);
    if (!isFiniteNumber(mileageKm)) throw bad('cars', i, 'mileageKm', mileageKm);
    if (!isIsoDate(mileageAsOf)) throw bad('cars', i, 'mileageAsOf', mileageAsOf);
    return { id, make, model, generation, bodyType, engineLabel, fuel, firstRegistration, mileageKm, mileageAsOf };
  });
  assertUniqueIds('cars', cars);
  return cars;
}

function parsePartTypes(raw: unknown): PartType[] {
  const types = rows('part-types', raw).map((r, i) => {
    const { partKey, namePl, zone } = r;
    if (!isNonEmptyString(partKey)) throw bad('part-types', i, 'partKey', partKey);
    if (!isNonEmptyString(namePl)) throw bad('part-types', i, 'namePl', namePl);
    if (!oneOf(ZONE_VALUES, zone)) throw bad('part-types', i, 'zone', zone);
    return { partKey, namePl, zone };
  });
  const seen = new Set<string>();
  types.forEach((type, index) => {
    if (seen.has(type.partKey)) throw bad('part-types', index, 'partKey', type.partKey);
    seen.add(type.partKey);
  });
  return types;
}

function parseSpecs(raw: unknown): PartSpec[] {
  const specs = rows('part-specs', raw).map((r, i) => {
    const { id, carId, partKey, categoryPl, criticality, autofixerCategoryUrl } = r;
    if (!isNonEmptyString(id)) throw bad('part-specs', i, 'id', id);
    if (!isNonEmptyString(carId)) throw bad('part-specs', i, 'carId', carId);
    if (!isNonEmptyString(partKey)) throw bad('part-specs', i, 'partKey', partKey);
    if (!isNonEmptyString(categoryPl)) throw bad('part-specs', i, 'categoryPl', categoryPl);
    if (!oneOf(CRITICALITY_VALUES, criticality)) throw bad('part-specs', i, 'criticality', criticality);
    if (autofixerCategoryUrl !== null && !isNonEmptyString(autofixerCategoryUrl)) {
      throw bad('part-specs', i, 'autofixerCategoryUrl', autofixerCategoryUrl);
    }
    return {
      id, carId, partKey, categoryPl, criticality, autofixerCategoryUrl,
      lifespan: parseLifespan('part-specs', i, r.lifespan),
      priceRangePln: parsePriceRange('part-specs', i, r.priceRangePln),
    };
  });
  assertUniqueIds('part-specs', specs);
  return specs;
}

function parseInstalled(raw: unknown): InstalledPart[] {
  const installed = rows('installed-parts', raw).map((r, i) => {
    const { id, carId, partSpecId, installedAt, installedAtKm, origin, source } = r;
    if (!isNonEmptyString(id)) throw bad('installed-parts', i, 'id', id);
    if (!isNonEmptyString(carId)) throw bad('installed-parts', i, 'carId', carId);
    if (!isNonEmptyString(partSpecId)) throw bad('installed-parts', i, 'partSpecId', partSpecId);
    if (!isIsoDate(installedAt)) throw bad('installed-parts', i, 'installedAt', installedAt);
    if (!isFiniteNumber(installedAtKm)) throw bad('installed-parts', i, 'installedAtKm', installedAtKm);
    if (!oneOf(ORIGIN_VALUES, origin)) throw bad('installed-parts', i, 'origin', origin);
    if (!oneOf(SOURCE_VALUES, source)) throw bad('installed-parts', i, 'source', source);
    return { id, carId, partSpecId, installedAt, installedAtKm, origin, source };
  });
  assertUniqueIds('installed-parts', installed);
  return installed;
}

function parseTips(raw: unknown): Tip[] {
  const tips = rows('tips', raw).map((r, i) => {
    const { id, textPl, zone } = r;
    if (!isNonEmptyString(id)) throw bad('tips', i, 'id', id);
    if (!isNonEmptyString(textPl)) throw bad('tips', i, 'textPl', textPl);
    if (zone !== null && !oneOf(ZONE_VALUES, zone)) throw bad('tips', i, 'zone', zone);
    return { id, textPl, zone };
  });
  assertUniqueIds('tips', tips);
  return tips;
}

export function parseGarage(raw: {
  cars: unknown; partTypes: unknown; specs: unknown; installed: unknown; tips: unknown;
}): Garage {
  const garage: Garage = {
    cars: parseCars(raw.cars),
    partTypes: parsePartTypes(raw.partTypes),
    specs: parseSpecs(raw.specs),
    installed: parseInstalled(raw.installed),
    tips: parseTips(raw.tips),
  };
  assertReferences(garage);
  return garage;
}

function assertReferences(garage: Garage): void {
  const carIds = new Set(garage.cars.map((car) => car.id));
  const partKeys = new Set(garage.partTypes.map((type) => type.partKey));
  const specIds = new Set(garage.specs.map((spec) => spec.id));
  garage.specs.forEach((spec, i) => {
    if (!carIds.has(spec.carId)) throw bad('part-specs', i, 'carId', spec.carId);
    if (!partKeys.has(spec.partKey)) throw bad('part-specs', i, 'partKey', spec.partKey);
  });
  garage.installed.forEach((part, i) => {
    if (!carIds.has(part.carId)) throw bad('installed-parts', i, 'carId', part.carId);
    if (!specIds.has(part.partSpecId)) throw bad('installed-parts', i, 'partSpecId', part.partSpecId);
  });
}

export function loadGarage(): Garage {
  return parseGarage({
    cars: carsJson,
    partTypes: partTypesJson,
    specs: specsJson,
    installed: installedJson,
    tips: tipsJson,
  });
}
