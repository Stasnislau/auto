import carsJson from '../cars.json';
import installedJson from '../installed-parts.json';
import partTypesJson from '../part-types.json';
import specsJson from '../part-specs.json';
import tipsJson from '../tips.json';
import { loadGarage, parseGarage } from '../garage';

type Raw = Parameters<typeof parseGarage>[0];
type Mutable = Record<string, unknown>;

function freshRaw(): Raw {
  return structuredClone({
    cars: carsJson, partTypes: partTypesJson, specs: specsJson, installed: installedJson, tips: tipsJson,
  });
}

function rowOf(raw: Raw, key: keyof Raw, index: number): Mutable {
  const list = raw[key];
  if (!Array.isArray(list)) throw new Error(`test setup: ${key} is not a list`);
  return list[index] as Mutable;
}

describe('parseGarage', () => {
  it('accepts the shipped JSON data', () => {
    // Catches: a validator so strict it rejects real data and blanks the app.
    const garage = loadGarage();
    expect(garage.cars.length).toBeGreaterThan(0);
    expect(garage.installed.length).toBeGreaterThan(0);
  });

  it('rejects a date that matches the pattern but is not on the calendar', () => {
    // Catches: "2026-02-30" passing load and throwing later at render.
    const raw = freshRaw();
    rowOf(raw, 'installed', 1).installedAt = '2026-02-30';
    expect(() => parseGarage(raw)).toThrow(/installed-parts\[1\]\.installedAt.*2026-02-30/);
  });

  it('accepts 29 February only in a leap year', () => {
    // Catches: calendar check that is too strict or ignores leap years.
    const leap = freshRaw();
    rowOf(leap, 'installed', 0).installedAt = '2024-02-29';
    expect(() => parseGarage(leap)).not.toThrow();
    const common = freshRaw();
    rowOf(common, 'installed', 0).installedAt = '2025-02-29';
    expect(() => parseGarage(common)).toThrow(/installedAt/);
  });

  it('rejects a lifespan with neither km nor months', () => {
    // Catches: spec that would throw only when wear is computed.
    const raw = freshRaw();
    rowOf(raw, 'specs', 2).lifespan = { km: null, months: null };
    expect(() => parseGarage(raw)).toThrow(/part-specs\[2\]\.lifespan/);
  });

  it.each([
    ['km', 0], ['km', -5000], ['months', 0], ['months', -1],
  ])('rejects lifespan.%s = %d', (field, value) => {
    // Catches: zero or negative lifespan giving Infinity or negative wear.
    const raw = freshRaw();
    const spec = rowOf(raw, 'specs', 0);
    spec.lifespan = { km: 10000, months: 12, [field]: value };
    expect(() => parseGarage(raw)).toThrow(new RegExp(`part-specs\\[0\\]\\.lifespan\\.${field}.*${value}`));
  });

  it('rejects a price range where min is above max', () => {
    // Catches: reversed price range shown to the user.
    const raw = freshRaw();
    rowOf(raw, 'specs', 3).priceRangePln = [500, 100];
    expect(() => parseGarage(raw)).toThrow(/part-specs\[3\]\.priceRangePln/);
  });

  it('accepts a price range with min equal to max', () => {
    // Catches: boundary `>=` instead of `>`.
    const raw = freshRaw();
    rowOf(raw, 'specs', 3).priceRangePln = [200, 200];
    expect(() => parseGarage(raw)).not.toThrow();
  });

  it.each([
    ['cars', 'cars'], ['specs', 'part-specs'], ['installed', 'installed-parts'], ['tips', 'tips'],
  ] as const)('rejects a duplicate id in %s', (key, file) => {
    // Catches: second row silently shadowing the first on lookup.
    const raw = freshRaw();
    rowOf(raw, key, 1).id = rowOf(raw, key, 0).id;
    expect(() => parseGarage(raw)).toThrow(new RegExp(`${file}\\[1\\]\\.id`));
  });

  it('rejects a duplicate partKey in part-types', () => {
    // Catches: ambiguous part type lookup.
    const raw = freshRaw();
    rowOf(raw, 'partTypes', 1).partKey = rowOf(raw, 'partTypes', 0).partKey;
    expect(() => parseGarage(raw)).toThrow(/part-types\[1\]\.partKey/);
  });

  it('rejects an installed part whose car does not exist, at load', () => {
    // Catches: dangling carId found only when that car is opened.
    const raw = freshRaw();
    rowOf(raw, 'installed', 4).carId = 'ghost-car';
    expect(() => parseGarage(raw)).toThrow(/installed-parts\[4\]\.carId.*ghost-car/);
  });

  it('rejects an installed part whose spec does not exist, at load', () => {
    // Catches: dangling partSpecId found only when the car is evaluated.
    const raw = freshRaw();
    rowOf(raw, 'installed', 4).partSpecId = 'ghost-spec';
    expect(() => parseGarage(raw)).toThrow(/installed-parts\[4\]\.partSpecId.*ghost-spec/);
  });

  it('rejects a spec whose part type does not exist, at load', () => {
    // Catches: dangling partKey found only when the car is evaluated.
    const raw = freshRaw();
    rowOf(raw, 'specs', 5).partKey = 'ghost-part';
    expect(() => parseGarage(raw)).toThrow(/part-specs\[5\]\.partKey.*ghost-part/);
  });

  it('rejects a spec whose car does not exist, at load', () => {
    // Catches: spec attached to a missing car.
    const raw = freshRaw();
    rowOf(raw, 'specs', 5).carId = 'ghost-car';
    expect(() => parseGarage(raw)).toThrow(/part-specs\[5\]\.carId.*ghost-car/);
  });

  it('names file, row and field for a non-object row', () => {
    // Catches: the old "Invalid cars[1]." message with no field.
    const raw = freshRaw();
    (raw.cars as unknown[])[1] = 'oops';
    expect(() => parseGarage(raw)).toThrow(/cars\[1\]\.row.*oops/);
  });
});
