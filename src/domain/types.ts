export type ISODate = string; // 'YYYY-MM-DD'

export type BodyType = 'hatchback' | 'sedan' | 'suv';
export type Criticality = 'critical' | 'important' | 'comfort';
export type PartZone = 'wheels' | 'brakes' | 'engine' | 'filters' | 'battery' | 'wipers' | 'suspension';

/** Nowa | OK | Wkrótce wymiana | Do wymiany | Pilne */
export type PartState = 'new' | 'ok' | 'dueSoon' | 'replace' | 'urgent';

export interface Lifespan {
  km: number | null;      // null = not distance based
  months: number | null;  // null = not time based
}

export interface Car {
  id: string;
  name?: string;                 // the driver's nickname; absent -> show make + model
  make: string;
  model: string;
  generation: string;
  bodyType: BodyType;
  engineLabel: string;           // '2.0 TDI'
  fuel: 'diesel' | 'petrol' | 'hybrid';
  firstRegistration: ISODate;
  mileageKm: number;             // odometer on mileageAsOf
  mileageAsOf: ISODate;
}

export interface PartType {
  partKey: string;               // 'brake-pads-front'
  namePl: string;                // short Polish name for rows: 'Klocki przód'
  zone: PartZone;
}

export interface PartSpec {
  id: string;
  carId: string;
  partKey: string;
  categoryPl: string;            // full Polish name: 'Klocki hamulcowe przód'
  lifespan: Lifespan;
  criticality: Criticality;
  priceRangePln: [number, number];
  autofixerCategoryUrl: string | null;
}

export interface InstalledPart {
  id: string;
  carId: string;
  partSpecId: string;
  installedAt: ISODate;
  installedAtKm: number;
  model?: string;                  // chosen product, e.g. 'Bosch S5'; absent = not set
  origin: 'factory' | 'replaced';  // physically: came with the car, or replaced later
  source: 'order' | 'manual';      // how the record exists: Autofixer order history, or entered by the driver
}

export interface Tip {
  id: string;
  textPl: string;
  zone: PartZone | null;           // null = generic tip, valid for every part
}

export interface Garage {
  cars: Car[];
  partTypes: PartType[];
  specs: PartSpec[];
  installed: InstalledPart[];
  tips: Tip[];
}

export interface Wear {
  ratio: number;                   // max(kmRatio, timeRatio); 1 = end of planned life
  kmRatio: number | null;
  timeRatio: number | null;
  drivenBy: 'km' | 'time';
  kmLeft: number | null;           // >= 0, null when not distance based
  monthsLeft: number | null;       // >= 0, null when not time based
}

export interface EvaluatedPart {
  installed: InstalledPart;
  spec: PartSpec;
  type: PartType;
  wear: Wear;
  state: PartState;
}

export type NextAction =
  | { kind: 'urgent' | 'replace' | 'dueSoon'; part: EvaluatedPart }
  | { kind: 'healthy'; part: EvaluatedPart | null }; // part = closest to due, null when the car has no parts

export interface HealthSummary {
  overall: 'healthy' | 'attention' | 'critical';
  counts: Record<PartState, number>;
  total: number;
}

export interface WearPoint {
  offsetKm: number;
  ratio: number;
  state: PartState;
}
