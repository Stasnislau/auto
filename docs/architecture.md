# Autofixer driver app: architecture

Status: design, 2026-12-13. Source decisions: `docs/research/decisions.md` plus the scope change of 2026-12-13 (two screens, below). Where this file and a research file disagree, this file wins; where this file and `decisions.md` disagree, the difference is listed in section 11.

Missing input: **there are no part images in the repo.** The drawer must show "a real image" (company requirement). Slice S0 (wave 1b) produces seven zone images (`assets/images/zones/<zone>.png`) with the `image-gen` skill; if Stas wants real photos instead, he names the source (open question 1). No stand-in picture ships.

## 0. Scope in one screen of text

Two screens, Expo Router stack:

1. **Dashboard** (`app/index.tsx`, opens first). Information-first, no 3D. Car dropdown, health summary, next-action hero, mileage forecast control, top 3 urgent parts, the explicit drawer button, entry "Sprawdź swoje auto". Carries the drawer, haptics and motion requirements on its own.
2. **Inspect car** (`app/inspect.tsx`, title "Sprawdź swoje auto"). Segmented toggle: **3D** (model with tinted hotspots) or **Lista** (every part, for weak phones). Same data, same selection model, same state colour map. Tap anywhere opens the same PartSheet.

The PartSheet (custom bottom drawer) is hosted once, above the stack, so both screens open the same instance and the "no repeat of the previous tip" memory is shared.

Out of scope: backend, persistence, dark mode, cart/checkout, WebView `<model-viewer>` fallback (list mode replaces it: it is cheaper, works everywhere and is useful by itself).

## 1. Folder and file map

Layer rule: `src/domain` is pure TypeScript (no `react`, no `react-native`, no `expo-*` imports, relative imports only); `src/data` loads and validates JSON; `src/state` holds app state; `src/features/*` are screens and feature UI; `src/components` is the shared UI kit (no business meaning, no domain imports except types); `src/theme` and `src/lib` are leaf modules. Imports go downward only: `app → features → components/state → domain/data/theme/lib`.

```
app/
  _layout.tsx                 root: fonts, GestureHandlerRootView, SafeAreaProvider, GarageProvider, PartSheetProvider, Stack, HapticIndicator
  index.tsx                   route "/" -> <DashboardScreen/>
  inspect.tsx                 route "/inspect" -> <InspectScreen/>
  dev-kit.tsx                 dev-only showcase of shared components (wave-1 review target; deleted in wave 4)
  dev-controls.tsx            dev-only Dropdown + SegmentedControl check (S4; deleted in wave 4)
  dev-sheet.tsx               dev-only sheet check (S7; deleted in wave 4)
  dev-3d.tsx                  dev-only 3D go/no-go (S3; deleted in wave 4)
src/domain/
  types.ts                    all domain types (section 2), the contract
  dates.ts                    DEMO_TODAY, monthsBetween
  wear.ts                     computeWear, partState, wearSeries, STATE_THRESHOLDS
  ranking.ts                  STATE_RANK, sortByUrgency, pickNextAction, summarizeHealth
  zones.ts                    zoneStates, nextPartInZone
  tips.ts                     tipsForZone, randomTip
  evaluate.ts                 evaluateCar (joins garage data, throws on broken references)
  __tests__/wear.test.ts      tests for wear.ts + dates.ts
  __tests__/ranking.test.ts   tests for ranking.ts + zones.ts
  __tests__/tips.test.ts      tests for tips.ts
  __tests__/evaluate.test.ts  evaluateCar on the real JSON (data integrity) and demo states
src/data/
  cars.json                   3 demo cars
  part-types.json             partKey -> Polish short name + zone (shared across cars)
  part-specs.json             catalogue: lifespan, criticality, price per fitment
  installed-parts.json        per-car state: what is installed, when, at what km, source
  tips.json                   Polish tips pool (generic + per zone)
  garage.ts                   loadGarage(): Garage, typed import of the 5 JSON files
  bodyTypes.ts                BODY_TYPES registry: BodyType -> model asset, wheel nodes, zone hotspots, camera
  zoneImages.ts               PartZone -> require('assets/images/zones/<zone>.png')
src/state/
  garageReducer.ts            pure reducer: selectCar, setMileageOffset, selectPart, setInspectMode
  GarageProvider.tsx          context: reducer + derived evaluation (useMemo), useGarage() hook
src/theme/
  colors.ts                   `colors` (= brand.md lightColors, plus scrimBase '#000000') + `palette`
  typography.ts               fontFamily, type scale from brand.md
  layout.ts                   space, radius, elevation
  motion.ts                   spring tokens, ease, sheetTuning, durations, stagger (motion.md 6.1)
  stateStyle.ts               PartState -> { tone colours, marker colour, icon }: the one state->colour map
  index.ts                    re-exports
src/copy/
  pl.ts                       every visible Polish string + formatters (formatKm, formatPln, formatDate)
src/lib/haptics/
  haptics.ts                  semantic haptics wrapper, throttle, dev event emitter (motion.md 6.6)
  index.ts                    re-export
src/components/
  Screen.tsx                  safe-area page with background and optional scroll
  Text.tsx                    typed text variants
  Card.tsx                    surface card, optional pressable with press-scale + tap haptic
  Button.tsx                  primary / secondary button, press-scale + tap haptic
  IconButton.tsx              round icon button (sheet close, back)
  StatePill.tsx               PartState pill: tint + text + icon from stateStyle
  ListRow.tsx                 generic row: leading slot, title, subtitle, trailing slot, selected
  SectionHeader.tsx           title + optional trailing action
  Dropdown.tsx                anchored option list (car picker)
  SegmentedControl.tsx        2-4 segments, animated thumb, select haptic (mileage, inspect mode)
  Appear.tsx                  staggered entrance wrapper
  WearGauge.tsx               SVG ring, animated draw-in, centre percentage
  WearBars.tsx                SVG-free bar chart from Views, staggered grow, 100% marker
  HapticIndicator.tsx         dev pill that shows each haptic event
  BottomSheet/useSheet.ts     sheet state machine: shared values, pan gesture, open/close, back button
  BottomSheet/sheetPhysics.ts pure worklets: rubberBand, decideRelease
  BottomSheet/BottomSheet.tsx backdrop + sheet surface + handle + close button
src/features/part-sheet/
  PartSheetProvider.tsx       hosts one BottomSheet above the stack; usePartSheet().open(partId)
  PartSheet.tsx               drawer content for one part (tip, image, gauge, bars, CTA)
src/features/dashboard/
  DashboardScreen.tsx         container: reads useGarage, composes sections
  CarPicker.tsx               Dropdown bound to cars
  HealthSummary.tsx           overall status + counts per state
  NextActionCard.tsx          hero card, 4 variants by NextAction.kind
  MileageForecast.tsx         SegmentedControl of mileage offsets + odometer line
  TopParts.tsx                section with the 3 most urgent PartRows + "Wszystkie części" link
src/features/parts-ui/
  PartRow.tsx                 ListRow + zone icon + StatePill + wear %; used by dashboard and inspect
src/features/inspect/
  InspectScreen.tsx           container: mode toggle, renders CarView3D or PartsList, GL-failure notice
  PartsList.tsx               every part as PartRow, layout animation
  useDefaultInspectMode.ts    expo-device check: weak device -> 'list'
src/features/car3d/
  CarView3D.tsx               props contract (section 6), GestureDetector + Canvas + error boundary
  CarScene.tsx                inside Canvas: model, wheel tint, hotspot markers, camera rig
  picking.ts                  raycast helper: screen point -> PartZone | null
  cameraFocus.ts              pure: zone hotspot -> camera preset
  GlErrorBoundary.tsx         catches GL/three errors, reports to parent
assets/models/                existing Kenney GLBs
assets/images/zones/          7 zone images (MISSING, see top)
metro.config.js               adds 'glb' to assetExts
jest.config.js                preset jest-expo, roots src/domain
CLAUDE.md                     project rules + component registry
README.md                     run, decisions, motion and haptics tables, cut list (wave 4)
```

`src/features/parts-ui` exists so dashboard and inspect never import each other.

## 2. Domain types and pure functions

### 2.1 `src/domain/types.ts` (verbatim contract)

```ts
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
```

### 2.2 Functions (exact signatures)

```ts
// dates.ts
export const DEMO_TODAY: ISODate = '2026-12-13';          // pinned demo clock, never `new Date()` in the app
export const DAYS_PER_MONTH = 30.4375;
export function monthsBetween(from: ISODate, to: ISODate): number;
// whole UTC days between the dates / 30.4375; negative results clamp to 0. Throws on a malformed date.

// wear.ts
export const STATE_THRESHOLDS = { newBelow: 0.1, dueSoonFrom: 0.7, replaceFrom: 1.0 } as const;
export function computeWear(spec: PartSpec, installed: InstalledPart, mileageKm: number, today: ISODate): Wear;
// usedKm = max(0, mileageKm - installed.installedAtKm); ageMonths = monthsBetween(installedAt, today)
// kmRatio = lifespan.km ? usedKm / km : null; timeRatio = lifespan.months ? ageMonths / months : null
// ratio = max of the non-null ratios; drivenBy = 'time' if timeRatio > kmRatio (null counts as -Infinity), else 'km'
// kmLeft = km ? max(0, km - usedKm) : null; monthsLeft = months ? max(0, months - ageMonths) : null
// Throws Error(`Part spec ${spec.id} has neither km nor months`) when both are null.
export function partState(ratio: number, criticality: Criticality): PartState;
// ratio >= 1.0 and criticality 'critical' -> 'urgent' (Pilne)
// ratio >= 1.0 otherwise                  -> 'replace' (Do wymiany)
// ratio >= 0.7                            -> 'dueSoon' (Wkrótce wymiana)
// ratio <  0.1                            -> 'new' (Nowa: less than 10% of planned life used)
// else                                    -> 'ok' (OK)
export function wearSeries(spec: PartSpec, installed: InstalledPart, mileageKm: number, today: ISODate,
                           offsetsKm: readonly number[]): WearPoint[];
// one point per offset: computeWear at mileageKm + offset, state via partState. Used by WearBars.

// ranking.ts
export const STATE_RANK: Record<PartState, number> = { urgent: 4, replace: 3, dueSoon: 2, ok: 1, new: 0 };
export function sortByUrgency(parts: readonly EvaluatedPart[]): EvaluatedPart[];
// new array; order: STATE_RANK desc, criticality (critical > important > comfort), wear.ratio desc, spec.partKey asc
export function pickNextAction(parts: readonly EvaluatedPart[]): NextAction;
// top = sortByUrgency(parts)[0]; top state urgent|replace|dueSoon -> that kind with top;
// otherwise { kind: 'healthy', part: part with the highest wear.ratio, or null }
export function summarizeHealth(parts: readonly EvaluatedPart[]): HealthSummary;
// overall: any 'urgent' -> 'critical'; any 'replace' or 'dueSoon' -> 'attention'; else 'healthy'

// zones.ts
export function zoneStates(parts: readonly EvaluatedPart[]): Partial<Record<PartZone, PartState>>;
// worst state (by STATE_RANK) per zone that has parts; zones without parts are absent
export function nextPartInZone(sorted: readonly EvaluatedPart[], zone: PartZone, currentPartId: string | null): EvaluatedPart | null;
// parts of `zone` in the given order; current not in zone -> first; current in zone -> the next one, wrapping; no parts -> null
// (tap a zone once = its most urgent part; tap again = the next part of the same zone)

// tips.ts
export function tipsForZone(tips: readonly Tip[], zone: PartZone): Tip[];   // zone tips + generic tips
export function randomTip(pool: readonly Tip[], previousId: string | null, random: () => number = Math.random): Tip;
// throws on an empty pool; pool of 1 returns that tip; otherwise never returns the tip whose id === previousId:
// pick index floor(random() * (n - 1)) among the pool without the previous tip

// evaluate.ts
export function evaluateCar(garage: Garage, carId: string, mileageKm: number, today: ISODate): EvaluatedPart[];
// installed parts of carId joined with spec and type; computeWear + partState.
// Throws Error naming the id on: unknown carId, installed.partSpecId without a spec, spec.partKey without a part type.
```

Mileage forecast offsets (UI constant, `src/features/dashboard/MileageForecast.tsx`): `[0, 5000, 10000, 20000]`. The forecast changes km only; time stays at `DEMO_TODAY`. Effective mileage = `car.mileageKm + offset`.

## 3. JSON data layout

Three kinds of knowledge stay in separate files: what a part is (`part-types.json`), how long it lasts on this fitment (`part-specs.json`, the catalogue), and what is in this car (`installed-parts.json`, per-car state). Wear is never stored.

Source: `docs/research/cars.md` section 5, transformed:

- `cars.json`: 3 cars, fields of `Car` only. Ids: `oct3-20tdi` (`sedan`), `golf7-14tsi` (`hatchback`), `chr-18h` (`suv`, replaces `corolla-e210-18h`: make Toyota, model C-HR, generation "I (AX10)", engineLabel "1.8 Hybrid", same mileage 52 300 km, first registration 2022-03-10, mileageAsOf 2026-12-13). Octavia's `bodyType` becomes `sedan` (decisions.md: liftback -> sedan model).
- `part-specs.json`: entries of cars.md section 5 reduced to the `PartSpec` fields; `cor-e210-*` ids become `chr-18h-*` with `carId: 'chr-18h'`. Kept part keys: `tyres, brake-pads-front, brake-discs-front, brake-fluid, engine-oil-service, timing-belt-kit, spark-plugs, battery-12v, air-filter, fuel-filter, cabin-filter, wipers, shock-front`. Dropped (no zone that reads well in 3D, none drives a demo state): `brake-pads-rear, coolant, clutch-kit, ecvt-fluid`.
- `part-types.json` (13 entries):

| partKey | namePl | zone |
|---|---|---|
| tyres | Opony | wheels |
| brake-pads-front | Klocki przód | brakes |
| brake-discs-front | Tarcze przód | brakes |
| brake-fluid | Płyn hamulcowy | brakes |
| engine-oil-service | Olej i filtr oleju | engine |
| timing-belt-kit | Rozrząd | engine |
| spark-plugs | Świece zapłonowe | engine |
| battery-12v | Akumulator 12 V | battery |
| air-filter | Filtr powietrza | filters |
| fuel-filter | Filtr paliwa | filters |
| cabin-filter | Filtr kabinowy | filters |
| wipers | Wycieraczki | wipers |
| shock-front | Amortyzatory przód | suspension |

- `installed-parts.json`: cars.md entries for kept part keys, ids renamed for the C-HR, plus `source`:
  - every `origin: 'factory'` part -> `source: 'manual'`;
  - replaced parts -> `source: 'order'`, except Octavia `brake-pads-front` and Golf `timing-belt-kit` -> `'manual'` (bought elsewhere: the story for why they slipped);
  - C-HR changes for the healthy variant: `battery-12v` -> `installedAt 2024-10-02, installedAtKm 38500, origin replaced, source order` (26.4/60 months, 15% km -> OK); `wipers` -> `installedAt 2026-11-24, installedAtKm 52000, source order` (5% -> Nowa).
- Expected states at `DEMO_TODAY`, offset 0 (the evaluate test asserts these):
  - Octavia: next action `urgent` = brake-pads-front (141%); cabin-filter `replace` (177%, comfort) ranks below it; overall `critical`.
  - Golf: next action `dueSoon` = timing-belt-kit (92%, time); overall `attention`; no `replace`/`urgent`.
  - C-HR: overall `healthy`; wipers `new`; at +5 000 km engine-oil-service (75%), cabin-filter (75%) and brake-pads-front (72%) become `dueSoon`. Golf at +20 000 km reaches `replace` via spark-plugs (120%), which demonstrates the replace hero.
- `tips.json`: 16 to 20 Polish tips, 2 per zone plus 4 to 6 generic; short (max ~140 characters), "ty" form, concrete (e.g. "Sprawdzaj ciśnienie w oponach raz w miesiącu, na zimnych oponach."). Ids `tip-<zone>-<n>`, `tip-generic-<n>`.
- `bodyTypes.ts` (TS, because Metro needs static `require`):

```ts
import type { BodyType, PartZone } from '@/domain/types';
export type Vec3 = readonly [number, number, number];
export interface CameraPreset { position: Vec3; target: Vec3; fov: number }
export interface BodyTypeSpec {
  model: number;                                  // require('...glb') asset id
  wheelNodes: readonly ['wheel-front-left', 'wheel-front-right', 'wheel-back-left', 'wheel-back-right'];
  hotspots: Record<Exclude<PartZone, 'wheels'>, Vec3>; // raw GLB model space, see section 6
  wheelFocus: Vec3;                               // camera target for zone 'wheels' (front-left hub)
  overview: CameraPreset;
}
export const BODY_TYPES: Record<BodyType, BodyTypeSpec>;
```

Adding a car = one entry in `cars.json`, its specs, its installed parts. Adding a body type = one union member + one `BODY_TYPES` entry (the compiler lists what is missing).

## 4. Shared components

All colours, sizes, radii, durations and springs come from `src/theme`. All visible strings come from `src/copy/pl.ts`. Haptics only through `src/lib/haptics`.

| Component | Props | Tokens | Motion | Haptic |
|---|---|---|---|---|
| Screen | `{ children; scroll?: boolean; contentStyle?: StyleProp<ViewStyle> }` | `colors.background`, `space[4]` gutter, safe-area insets | none | none |
| Text | `{ variant: 'display'\|'title'\|'heading'\|'body'\|'bodyStrong'\|'caption'\|'overline'\|'number'; tone?: 'primary'\|'secondary'\|'muted'\|'onPrimary'\|'brand'; children; numberOfLines?; style?; accessibilityRole? }` | `type.*`, text colours; `number` uses `fontVariant: ['tabular-nums']` | none | none |
| Card | `{ children; onPress?: () => void; accessibilityLabel?: string; style?; padding?: keyof typeof space }` | `surfaceRaised`, `border`, `radius.xl`, `elevation.sm` | press scale 0.97 `spring.press` when `onPress` | `tap` on press-in |
| Button | `{ label: string; onPress: () => void; variant?: 'primary'\|'secondary'; icon?: FeatherName; accessibilityHint?: string; disabled?: boolean }` | primary fill `brandPrimary`, pressed `brandPrimaryPressed`, label `type.heading` 18/700 (contrast rule, brand.md), `radius.md`, min height 52 | press scale 0.97 | `tap` on press-in |
| IconButton | `{ icon: FeatherName; onPress: () => void; accessibilityLabel: string; size?: 40\|44 }` | `surface`, `textPrimary`, `radius.pill`, hit slop to 48 | press scale | `tap` |
| StatePill | `{ state: PartState; size?: 'sm'\|'md' }` | `stateStyle[state]` tint + text + icon, `radius.pill`, `type.caption` | none (parent animates) | none |
| ListRow | `{ title: string; subtitle?: string; leading?: ReactNode; trailing?: ReactNode; selected?: boolean; onPress?: () => void; accessibilityLabel: string }` | `surfaceRaised`, hairline `border`, `space[4]`, min height 64, selected = `brandPrimaryTint` + 3 px left bar | press scale | `tap` |
| SectionHeader | `{ title: string; action?: { label: string; onPress: () => void } }` | `type.heading`, action `brandPrimaryPressed` text | none | `tap` via action press |
| Dropdown<T extends string> | `{ value: T; options: { value: T; label: string; sublabel?: string }[]; onChange: (v: T) => void; accessibilityLabel: string }` | field = Card style; menu `surfaceRaised`, `elevation.md` | menu items `Appear` (base 0, step 40); chevron rotates 180° with `spring.press` | `tap` on open, `select` on change |
| SegmentedControl<T extends string> | `{ value: T; segments: { value: T; label: string }[]; onChange: (v: T) => void; accessibilityLabel: string }` | track `surface`, thumb `surfaceRaised` + `elevation.sm`, `radius.lg`, label `type.caption` bold | thumb `translateX` + width with `spring.layout` | `select` per change |
| Appear | `{ index: number; children; baseDelay?: number; stepDelay?: number; distance?: number; style? }` | `stagger.*`, `ease` | opacity 0->1 + translateY 18->0, 420 ms, delay `base + i*step`; reduced motion = no animation | none |
| WearGauge | `{ ratio: number; state: PartState; size: 72\|112; delayMs?: number; accessibilityLabel: string }` | track `chart.gaugeTrack`, fill `stateStyle[state].marker`, centre `type.number` | ring draw-in `withDelay(delayMs, withTiming(1, 900 ms, ease))`, capped at 100% fill, number shows real % (may exceed 100) | `success` once when it finishes and `state` is `new` or `ok` |
| WearBars | `{ points: { label: string; ratio: number; state: PartState }[]; delayMs?: number; height?: number; markerLabel: string; accessibilityLabel: string }` | bar colour `stateStyle[state].marker`, grid `chart.gridLine`, labels `type.caption` muted, bar radius `radius.xs` | bars grow `scaleY` 0->1 from bottom, stagger 50 ms, 420 ms ease | none |
| HapticIndicator | `{}` (subscribes to `haptics.subscribe`) | `brandSecondary` pill, `textOnPrimary`, `type.caption` | fade in 120 ms, out after 700 ms | n/a; renders only when `__DEV__` or `SHOW_HAPTICS` env flag is set |
| BottomSheet | `{ sheet: SheetApi; accessibilityLabel: string; children: ReactNode }` | `surfaceRaised`, top radius `radius.sheet`, `elevation.sheet`, scrim black at `sheetTuning.backdropMax`, handle 36x4 `grey.300` | section 7 | `open`, `close`, `threshold`, `snapBack` (section 7) |

`FeatherName` = `keyof typeof Feather.glyphMap` from `@expo/vector-icons` (bundled in Expo Go).

`stateStyle.ts` is the single state -> colour map, used by StatePill, PartRow icons, WearGauge, WearBars and 3D markers:

| PartState | Label (pl.ts) | tint / text | marker (gauge, bars, 3D, row icon) | icon |
|---|---|---|---|---|
| urgent | Pilne | `dangerTint` / `dangerText` | `#DC2626` red | `alert-octagon` |
| replace | Do wymiany | `brandPrimaryTint` / `brandPrimaryPressed` | `#EA580C` brand orange | `alert-triangle` |
| dueSoon | Wkrótce wymiana | `warningTint` / `warningText` | `#F5B301` amber | `clock` |
| ok | OK | `surface` / `textSecondary` | `#9394A3` neutral grey | `check` |
| new | Nowa | `successTint` / `successText` | `#34A853` green | `star` |

In 3D only urgent/replace/dueSoon get coloured markers; ok/new markers use the neutral grey at 60% opacity, so colour on the car means "look here".

PartRow (`src/features/parts-ui/PartRow.tsx`, built in S8):

```ts
export interface PartRowProps {
  part: EvaluatedPart;
  selected?: boolean;
  onPress: (partId: string) => void;   // receives part.installed.id
}
// ListRow with leading zone icon (Feather, tinted stateStyle[state].marker in a tint tile), title type.namePl,
// subtitle pl.row.wear(formatPct) + ' · ' + left (formatKm(kmLeft) or pl.dashboard.hero.leftMonths), trailing StatePill sm,
// accessibilityLabel pl.row.a11y(...). Zone icons: wheels 'disc', brakes 'octagon', engine 'settings', filters 'wind',
// battery 'battery-charging', wipers 'cloud-rain', suspension 'chevrons-down' (in stateStyle.ts as zoneIcon).
```

Selection id everywhere is `InstalledPart.id`.

### 4.1 Component registry (copied into `CLAUDE.md`)

| Component | Path | Use for |
|---|---|---|
| Screen | `src/components/Screen.tsx` | every route's root |
| Text | `src/components/Text.tsx` | all text; no raw `<Text>` from react-native |
| Card | `src/components/Card.tsx` | any raised surface, pressable or not |
| Button | `src/components/Button.tsx` | labelled actions |
| IconButton | `src/components/IconButton.tsx` | icon-only actions (close, back) |
| StatePill | `src/components/StatePill.tsx` | any display of a PartState |
| ListRow | `src/components/ListRow.tsx` | any tappable row |
| SectionHeader | `src/components/SectionHeader.tsx` | section titles with optional action |
| Dropdown | `src/components/Dropdown.tsx` | single choice from a list (car picker) |
| SegmentedControl | `src/components/SegmentedControl.tsx` | 2-4 mutually exclusive options |
| Appear | `src/components/Appear.tsx` | staggered entrance |
| WearGauge | `src/components/WearGauge.tsx` | one wear ratio as a ring |
| WearBars | `src/components/WearBars.tsx` | wear series as bars |
| HapticIndicator | `src/components/HapticIndicator.tsx` | dev display of haptics (mounted once in `_layout`) |
| BottomSheet + useSheet | `src/components/BottomSheet/` | the drawer; content passed as children |
| PartRow | `src/features/parts-ui/PartRow.tsx` | one EvaluatedPart as a row (dashboard + inspect) |
| PartSheet | `src/features/part-sheet/` | part details drawer; open with `usePartSheet().open(partId)` |

## 5. Screen specs

### 5.1 State (`src/state`)

```ts
// garageReducer.ts
export type InspectMode = '3d' | 'list';
export interface GarageState {
  carId: string;
  mileageOffsetKm: number;
  selectedPartId: string | null;     // shared selection: 3D, list and sheet
  inspectMode: InspectMode;          // initial value from defaultInspectMode() (section 10.1)
  glFailed: boolean;
}
export type GarageAction =
  | { type: 'selectCar'; carId: string }              // also resets selectedPartId and mileageOffsetKm
  | { type: 'setMileageOffset'; offsetKm: number }
  | { type: 'selectPart'; partId: string | null }
  | { type: 'setInspectMode'; mode: InspectMode }
  | { type: 'glFailed' }                              // sets glFailed true and inspectMode 'list'
  | { type: 'retryGl' };                              // sets glFailed false and inspectMode '3d' (remounts the canvas)
export function garageReducer(state: GarageState, action: GarageAction): GarageState;

// GarageProvider.tsx
export interface GarageView {
  state: GarageState;
  dispatch: (a: GarageAction) => void;
  garage: Garage;                    // loaded once
  car: Car;
  mileageKm: number;                 // car.mileageKm + offset
  parts: EvaluatedPart[];            // sortByUrgency(evaluateCar(...)), memoised on carId + offset
  next: NextAction;
  health: HealthSummary;
  zones: Partial<Record<PartZone, PartState>>;
}
export function GarageProvider(props: { children: ReactNode }): JSX.Element;
export function useGarage(): GarageView;  // throws outside the provider
```

Initial car: `oct3-20tdi` (the most dramatic state on first open). Car order in the dropdown: Octavia, Golf, C-HR.

```ts
// features/part-sheet/PartSheetProvider.tsx
export function PartSheetProvider(props: { children: ReactNode }): JSX.Element;
export function usePartSheet(): { open: (partId: string) => void; close: () => void };
// open(): dispatch selectPart, roll tip = randomTip(tipsForZone(tips, zone), lastTipIdRef.current), sheet.open()
// It wraps the Stack in an Animated.View that scales 1 -> 0.94 with sheet.progress (depth effect, motion.md 4.4).
```

### 5.2 Dashboard (top to bottom)

1. **CarPicker**: overline "Twoje auto"; Dropdown with label `{make} {model} {generation}`, sublabel `{engineLabel} · {formatKm(mileageKm)}`. Change -> `selectCar`, haptic `select`; if the new car's `next.kind === 'urgent'`, haptic `warning` 250 ms later (one meaningful alert).
2. **HealthSummary** (Card): status line by `health.overall` and three counts (Pilne + Do wymiany, Wkrótce wymiana, OK + Nowa) as number + label, each with its state marker dot.
3. **NextActionCard** (Card, hero): WearGauge 72 + overline + title + detail + Button. Variant by `next.kind`. Button opens the PartSheet for `next.part`.
4. **MileageForecast**: SectionHeader "Prognoza przebiegu", SegmentedControl `Teraz | +5 tys. | +10 tys. | +20 tys.`, caption with the effective odometer. Change -> `setMileageOffset`, haptic `select`; hero, summary and list recompute.
5. **TopParts**: SectionHeader "Najpilniejsze części" with action "Wszystkie części" (-> `/inspect` in list mode); 3 PartRows (`parts.slice(0, 3)`), each `Animated.View layout={LinearTransition.springify()...}` with `spring.layout` numbers, so a forecast change visibly reorders. Tap -> PartSheet.
6. **Drawer button**: Button secondary, icon `message-circle`, label "Porada dla Twojego auta". Opens the PartSheet for `next.part` (healthy car without parts: disabled). This is the explicit labelled drawer trigger the brief asks for.
7. **Entry to inspect**: Card with car icon, "Sprawdź swoje auto", sub "Model 3D lub lista wszystkich części", chevron. -> `router.push('/inspect')`, haptic `tap`.

State variants (all data-driven, no flags):

| Variant | Car at offset 0 | Hero | Summary line |
|---|---|---|---|
| Overdue critical | Octavia | overline "PILNE" (danger), title `categoryPl`, detail "Zużycie {pct}% · część ważna dla bezpieczeństwa", button "Dobierz część" | "Wymaga pilnej uwagi" |
| Replace (non-critical overdue) | none at 0; reachable via forecast | overline "DO WYMIANY", detail "Zużycie {pct}% · minął zalecany okres", button "Dobierz część" | "Wymaga uwagi" |
| Due soon | Golf | overline "WKRÓTCE WYMIANA", detail "Zostało ok. {km}" or "Zostało ok. {n} mies." by `wear.drivenBy`, button "Dobierz część" | "Wymaga uwagi" |
| Healthy | C-HR | overline "WSZYSTKO W PORZĄDKU" (success), title "Auto w dobrej formie", detail "Najbliżej wymiany: {namePl}, za ok. {km or months}", button "Zobacz szczegóły"; gauge `success` haptic | "Auto w dobrej formie" |

Below every non-healthy hero title: fitment chip "Pasuje do Twojego auta" (check icon, `successTint`).

Motion on the dashboard: sections enter with `Appear` (base 80, step 55) on first mount and on car change (key the section list by `carId`); hero gauge draws in; list reorders with layout spring; hero content cross-fades on variant change (`entering={FadeIn.duration(220)}`, `exiting={FadeOut.duration(150)}` keyed by `next.kind + next.part?.spec.id`).

### 5.3 Inspect car (`/inspect`)

Header row: IconButton `arrow-left` ("Wróć"), title "Sprawdź swoje auto", car name caption. SegmentedControl `Model 3D | Lista` bound to `inspectMode`; haptic `select` on change.

- **Default mode** (`useDefaultInspectMode`, runs once when `inspectMode === null`): `'list'` when `Device.totalMemory < 3 * 1024 ** 3` or `Device.deviceYearClass !== null && Device.deviceYearClass < 2019`; otherwise `'3d'`. `expo-device` API names `totalMemory` and `deviceYearClass` are **VERIFY** (Context7 or the Expo docs page) before S10 starts. Unknown values (null) do not count as weak. Note: the AVD `Medium_Phone_API_36.1` default RAM may be 2 GB, which picks list mode; set AVD RAM to 4 GB for the recording or switch by hand.
- **GL failure**: `GlErrorBoundary` catches the error, logs it with `console.error`, dispatches `glFailed`; the screen shows list mode with a notice Card "Model 3D nie działa na tym urządzeniu. Pokazujemy listę części." and the 3D segment stays selectable: choosing it dispatches `retryGl` (canvas is keyed by a retry counter in InspectScreen state, so it remounts).
- **3D mode**: `CarView3D` (section 6) fills the top ~55% of the screen; below it a selected-part strip: PartRow for `selectedPartId` or the hint "Dotknij zaznaczonego miejsca na aucie". Tapping a zone: `nextPartInZone(parts, zone, selectedPartId)` -> `selectPart` + haptic `select` + camera focus + `usePartSheet().open(partId)` (the same PartSheet as everywhere). After the sheet closes, tapping the same zone again opens its next part. Tapping the strip reopens the sheet for the selected part.
- **List mode**: `PartsList` = every part, sorted by urgency, PartRow with zone icon tinted by `stateStyle[state].marker`; selected row highlighted; tap -> PartSheet. Rows enter with `Appear` (base 60, step 40, max 10 staggered, the rest without delay).

### 5.4 PartSheet content (both screens)

Order (Appear indices 0-5): title `categoryPl` + StatePill; WearGauge 112 + facts (fitment chip "Pasuje do Twojego auta", source line, price "Cena części: {min}–{max} zł"); tip card ("Porada", random tip) with the zone image 88x88 beside it; WearBars "Zużycie w najbliższych 5 000 km" (offsets 0, 1000 ... 5000, labels "teraz", "+1 tys." ... "+5 tys.", marker "wymiana" at 100%); Button "Dobierz część" -> `Linking.openURL(spec.autofixerCategoryUrl)` (hidden when null); close IconButton in the sheet header ("Zamknij").

Source line: origin factory -> "Część fabryczna, od {formatDate(installedAt)}"; source order -> "Zamówione w Autofixer, {date}"; manual -> "Wymienione {date}, wpis ręczny".

### 5.5 Haptic moments

| Moment | Haptic |
|---|---|
| Press-in on Card, Button, IconButton, ListRow | `tap` |
| Dropdown option chosen, segment changed, 3D zone selected | `select` |
| Switched to a car whose next action is urgent | `warning` |
| Healthy hero gauge finishes | `success` |
| Sheet starts opening | `open` |
| Drag crosses the dismiss line (either way) | `threshold` |
| Sheet released to close / backdrop / close button / Android back | `close` |
| Sheet released and snapping back | `snapBack` |

### 5.6 Polish copy (`src/copy/pl.ts`, complete)

```ts
export const pl = {
  state: { new: 'Nowa', ok: 'OK', dueSoon: 'Wkrótce wymiana', replace: 'Do wymiany', urgent: 'Pilne' },
  dashboard: {
    carOverline: 'Twoje auto', carPickerA11y: 'Wybierz auto',
    healthTitle: 'Stan auta',
    overall: { healthy: 'Auto w dobrej formie', attention: 'Wymaga uwagi', critical: 'Wymaga pilnej uwagi' },
    countUrgent: 'pilne i do wymiany', countSoon: 'wkrótce wymiana', countOk: 'w porządku',
    hero: {
      urgent: 'PILNE', replace: 'DO WYMIANY', dueSoon: 'WKRÓTCE WYMIANA', healthy: 'WSZYSTKO W PORZĄDKU',
      healthyTitle: 'Auto w dobrej formie',
      urgentDetail: (pct: string) => `Zużycie ${pct} · część ważna dla bezpieczeństwa`,
      replaceDetail: (pct: string) => `Zużycie ${pct} · minął zalecany okres`,
      leftKm: (km: string) => `Zostało ok. ${km}`,
      leftMonths: (n: number) => `Zostało ok. ${n} mies.`,
      healthyDetail: (name: string, left: string) => `Najbliżej wymiany: ${name}, za ok. ${left}`,
      ctaBuy: 'Dobierz część', ctaDetails: 'Zobacz szczegóły',
    },
    fitment: 'Pasuje do Twojego auta',
    forecastTitle: 'Prognoza przebiegu', forecastA11y: 'Prognoza przebiegu auta',
    forecastSegments: ['Teraz', '+5 tys.', '+10 tys.', '+20 tys.'],
    odometerNow: (km: string) => `Przebieg: ${km}`,
    odometerForecast: (km: string) => `Przebieg za chwilę: ${km} (prognoza)`,
    topTitle: 'Najpilniejsze części', topAll: 'Wszystkie części',
    drawerButton: 'Porada dla Twojego auta',
    inspectTitle: 'Sprawdź swoje auto', inspectSub: 'Model 3D lub lista wszystkich części',
  },
  inspect: {
    loading: 'Ładowanie modelu…',
    title: 'Sprawdź swoje auto', back: 'Wróć', modeA11y: 'Sposób przeglądania auta', modes: { '3d': 'Model 3D', list: 'Lista' },
    hint: 'Dotknij zaznaczonego miejsca na aucie',
    glFailed: 'Model 3D nie działa na tym urządzeniu. Pokazujemy listę części.',
    canvasA11y: 'Model 3D auta z zaznaczonymi częściami',
  },
  row: {
    wear: (pct: string) => `Zużycie ${pct}`,
    a11y: (name: string, state: string, pct: string) => `${name}, ${state}, zużycie ${pct}`,
  },
  sheet: {
    a11y: 'Szczegóły części', close: 'Zamknij', tipTitle: 'Porada',
    chartTitle: 'Zużycie w najbliższych 5 000 km', chartMarker: 'wymiana',
    chartLabels: ['teraz', '+1 tys.', '+2 tys.', '+3 tys.', '+4 tys.', '+5 tys.'],
    price: (min: string, max: string) => `Cena części: ${min}–${max}`,
    sourceFactory: (d: string) => `Część fabryczna, od ${d}`,
    sourceOrder: (d: string) => `Zamówione w Autofixer, ${d}`,
    sourceManual: (d: string) => `Wymienione ${d}, wpis ręczny`,
    cta: 'Dobierz część', gaugeLabel: 'zużycia',
  },
  haptics: { tap: 'dotyk', select: 'wybór', open: 'otwarcie', close: 'zamknięcie', threshold: 'próg',
             snapBack: 'powrót', success: 'sukces', warning: 'ostrzeżenie' },
} as const;
// formatters: formatKm(n) -> '218 400 km' (Intl.NumberFormat('pl-PL'), non-breaking spaces);
// formatPln(n) -> '320 zł'; formatPct(ratio) -> '141%'; formatDate(iso) -> '24.11.2026'
// Intl on Hermes: VERIFY 'pl-PL' grouping on the emulator; if Hermes lacks it, format with a regex in pl.ts (no dependency).
```

## 6. The 3D module

### 6.1 Contract (`src/features/car3d/CarView3D.tsx`)

```ts
export interface CarView3DProps {
  bodyType: BodyType;
  zones: Partial<Record<PartZone, PartState>>;   // from useGarage().zones
  selectedZone: PartZone | null;                 // zone of the selected part
  onZonePress: (zone: PartZone) => void;
  onGlError: (error: Error) => void;             // InspectScreen dispatches glFailed
  accessibilityLabel: string;
}
```

The 3D view knows nothing about parts, specs or wear; list mode and 3D share the selection through `selectedPartId` in GarageState.

### 6.2 Loading

- `metro.config.js`: `config.resolver.assetExts.push('glb')` on the Expo default config (never replace the array).
- `<Canvas>` from `@react-three/fiber/native`, model via `useGLTF(BODY_TYPES[bodyType].model)` from `@react-three/drei/native`, inside `<Suspense>` with a quiet placeholder (neutral surface + "Ładowanie modelu…" caption, add to pl.ts as `inspect.loading`).
- Versions per model3d.md: `three@0.187.0`, `@react-three/fiber@9.8.2` (needs >= 9.4.2), `@react-three/drei@10.7.9`, `expo-gl` via `npx expo install`. Confirm peer ranges against the installed React 19.3 at scaffold time (**VERIFY**; r3f 9.8.2 peer says react >=19 <19.4).
- Raw GLB coordinates, no normalisation: every model is already centred in X/Z, ground at y = 0, front at +Z, +X is the car's left side (measured from the files: wheel-front-left at x = +0.3, z > 0). Lights: one ambient (1.0) + one directional at `[3, 5, 4]` (1.3). `dpr={[1, 1.5]}`, `frameloop="always"` first; `"demand"` + `invalidate()` is stretch.
- Clone the scene and its materials once per body type (`useMemo`), so tints never leak into the cached GLTF.

### 6.3 Hotspots (raw model space, **tune on device**)

Measured from the GLBs: wheel radius 0.3, wheel centre y 0.3, wheel outer face x ≈ ±0.60.

| | hatchback | sedan | suv |
|---|---|---|---|
| body bounds x / y / z | ±0.65 / 0.15–1.10 / −1.45–1.40 | ±0.75 / 0.15–1.30 / −1.30–1.25 | ±0.75 / 0.20–1.30 / −1.20–1.35 |
| front wheel z | 0.81 | 0.66 | 0.76 |
| brakes (FL hub face) | [0.63, 0.30, 0.81] | [0.63, 0.30, 0.66] | [0.63, 0.30, 0.76] |
| suspension (above FL arch) | [0.55, 0.68, 0.81] | [0.62, 0.70, 0.66] | [0.62, 0.74, 0.76] |
| engine (hood centre) | [0.00, 0.78, 1.05] | [0.00, 0.82, 0.95] | [0.00, 0.92, 1.05] |
| filters (hood, left) | [0.38, 0.76, 0.95] | [0.42, 0.80, 0.88] | [0.42, 0.90, 0.98] |
| battery (hood, right) | [−0.38, 0.76, 0.95] | [−0.42, 0.80, 0.88] | [−0.42, 0.90, 0.98] |
| wipers (windscreen base) | [0.00, 0.88, 0.55] | [0.00, 0.96, 0.45] | [0.00, 1.02, 0.60] |
| wheelFocus | [0.45, 0.30, 0.81] | [0.45, 0.30, 0.66] | [0.45, 0.30, 0.76] |
| overview camera | pos [3.0, 2.0, 3.4], target [0, 0.5, 0.2], fov 35 | pos [3.2, 2.1, 3.4], target [0, 0.55, 0.1], fov 35 | pos [3.2, 2.2, 3.5], target [0, 0.6, 0.2], fov 35 |

Each zone: a visible marker sphere (r 0.045, selected r 0.065 with a slow pulse) coloured by `stateStyle[zones[zone]].marker` (neutral grey for ok/new/absent), plus an invisible hit sphere (r 0.12, `visible={false}`, still raycastable via `layers` or `material.transparent opacity 0` — **VERIFY** which one three 0.187 raycasts). Zone `wheels`: the four wheel meshes are the hit targets; their material gets `emissive` = tyre state marker at intensity 0.35 when dueSoon or worse. A zone with no parts on this car (e.g. battery on the Octavia) renders no marker.

### 6.4 Picking, orbit, focus

- One `GestureDetector` around the Canvas with `useExclusiveGestures(tap, pan)` (GH3 composition, confirmed in docs): tap wins if the finger does not move.
- `useTapGesture({ runOnJS: true, onDeactivate: e => !e.canceled && pick(e.x, e.y) })` (event fields `x`, `y` relative to the detector view: confirmed; `runOnJS` option on tap: **VERIFY**, confirmed for pan).
- `pick` is a ref filled by a `<PickBridge>` inside the Canvas (`useThree` gives `camera` and `size`); `picking.ts`: `pickZone(x, y, size, camera, targets: THREE.Object3D[]): PartZone | null` builds NDC, `Raycaster.setFromCamera`, `intersectObjects(targets, false)`, returns `object.userData.zone` of the nearest hit.
- Orbit: `usePanGesture({ activeOffsetX: [-6, 6], onUpdate: e => { yaw.value += e.changeX * 0.01 } })`; the car group's `rotation.y` reads `yaw.value` in `useFrame` (reading a shared value on the JS thread every frame: **VERIFY** no Reanimated 4 strict-mode warning; else mirror into a ref via `useAnimatedReaction` + `scheduleOnRN`).
- Focus: when `selectedZone` changes, `yaw.value = withTiming(0, { duration: 500, easing: ease })` and the camera rig eases (`THREE.MathUtils.damp`, lambda 6) to `cameraFocus(zoneTarget)`; `null` -> overview. `cameraFocus.ts`: `cameraFocus(target: Vec3): CameraPreset` = position `[target[0] + 1.3 * sign(target[0] || 1), target[1] + 0.9, target[2] + 1.5]`, fov 35.

### 6.5 Go/no-go in the first 20 minutes (slice S3)

`app/dev-3d.tsx`, dev-only route:

1. Minute 0–8: `<Canvas>` with a spinning box in Expo Go on the AVD. Fail with "WebGL 1 is not supported" (expo/expo#51543): apply the workaround from the issue (hide `WebGLRenderingContext` while `new THREE.WebGLRenderer` runs, inside `features/car3d/glCompat.ts`, one place) **or** switch to a dev build `npx expo run:android`. Any other GL error: no-go.
2. Minute 8–14: `useGLTF(require('../assets/models/sedan.glb'))` renders; log the node names (expect `body`, four `wheel-*`).
3. Minute 14–20: a tap on a wheel logs `wheel-front-left`; a horizontal pan rotates the car; FPS on the AVD feels above ~20.

Go: all three pass -> S11 builds full 3D. No-go: 3D mode ships as the GL-failure path (list mode + notice) and the README says why; S11 is skipped; nothing else in the plan changes because list mode is a full mode, not a fallback. There is no WebView fallback.

## 7. RAW DRAWER TEMPLATE

Template for S7, not a source file. API facts confirmed in docs: `usePanGesture` options `activeOffsetY`, `failOffsetX`, callbacks `onActivate/onUpdate/onDeactivate`, `onDeactivate` event has `canceled`; pan event data `translationY`, `velocityY`; `scheduleOnRN(fn, ...args)` from `react-native-worklets`. Lines marked `// VERIFY` are not confirmed to compile.

```ts
// src/theme/motion.ts (excerpt)
import { Easing, type WithSpringConfig } from 'react-native-reanimated';
export const spring = {
  sheetOpen:     { mass: 1,   stiffness: 250, damping: 24 },
  sheetClose:    { mass: 1,   stiffness: 225, damping: 30, overshootClamping: true },
  sheetSnapBack: { mass: 1,   stiffness: 300, damping: 22 },
  press:         { mass: 0.5, stiffness: 500, damping: 20 },
  layout:        { mass: 1,   stiffness: 260, damping: 26 },
} satisfies Record<string, WithSpringConfig>;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const sheetTuning = {
  dismissDistance: 0.3, dismissVelocity: 900, upwardFlickCancel: -500, projectionSeconds: 0.18,
  projectedDismiss: 0.5, rubberBand: 0.12, thresholdHysteresis: 16, backdropMax: 0.55, overbleed: 48,
  reducedFadeMs: 150,
} as const;
export const stagger = { sheetBase: 140, sheetStep: 65, listBase: 80, listStep: 55, durationMs: 420, distance: 18 } as const;
```

```ts
// src/components/BottomSheet/sheetPhysics.ts
import { sheetTuning } from '@/theme/motion';

export function rubberBand(y: number): number {
  'worklet';
  return y < 0 ? y * sheetTuning.rubberBand : y;
}

/** true = dismiss, false = snap back. H = sheet height in px. */
export function decideRelease(translateY: number, velocityY: number, H: number): boolean {
  'worklet';
  if (velocityY < sheetTuning.upwardFlickCancel) return false;
  const projected = translateY + velocityY * sheetTuning.projectionSeconds;
  return (
    translateY > H * sheetTuning.dismissDistance ||
    velocityY > sheetTuning.dismissVelocity ||
    projected > H * sheetTuning.projectedDismiss
  );
}
```

```ts
// src/components/BottomSheet/useSheet.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, type LayoutChangeEvent } from 'react-native';
import {
  cancelAnimation, useDerivedValue, useReducedMotion, useSharedValue, withSpring, withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { usePanGesture } from 'react-native-gesture-handler';
import { haptics } from '@/lib/haptics';
import { sheetTuning, spring } from '@/theme/motion';
import { decideRelease, rubberBand } from './sheetPhysics';

const OFFSCREEN = 4000;

export interface SheetApi {
  isMounted: boolean;
  translateY: SharedValue<number>;
  height: SharedValue<number>;
  progress: SharedValue<number>;      // 0 closed .. 1 open; drives backdrop and the stack depth effect
  fade: SharedValue<number>;          // reduced-motion opacity; 1 otherwise
  gesture: ReturnType<typeof usePanGesture>;
  onLayout: (e: LayoutChangeEvent) => void;
  open: () => void;
  close: () => void;
}

export function useSheet(onClosed?: () => void): SheetApi {
  const reduced = useReducedMotion();
  const [isMounted, setMounted] = useState(false);
  const height = useSharedValue(0);
  const translateY = useSharedValue(OFFSCREEN);
  const fade = useSharedValue(1);
  const startY = useSharedValue(0);
  const pastLine = useSharedValue(false);
  const closing = useSharedValue(false);
  const pendingOpen = useRef(false);
  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;

  const progress = useDerivedValue(() => {
    const H = height.value;
    if (H === 0) return 0;
    return 1 - Math.min(Math.max(translateY.value / H, 0), 1);
  });

  const finishClose = useCallback(() => {
    setMounted(false);
    onClosedRef.current?.();
  }, []);

  const animateClose = useCallback((velocity: number) => {
    'worklet';
    closing.value = true;
    const done = (finished?: boolean) => {
      'worklet';
      if (finished) {
        closing.value = false;
        translateY.value = OFFSCREEN;
        height.value = 0;
        scheduleOnRN(finishClose);
      }
    };
    if (reduced) {
      fade.value = withTiming(0, { duration: sheetTuning.reducedFadeMs }, done);
    } else {
      translateY.value = withSpring(height.value, { ...spring.sheetClose, velocity }, done);
    }
  }, [reduced, finishClose]);                                           // VERIFY: worklet created by useCallback is callable from the gesture worklet

  const close = useCallback(() => {
    if (closing.value || !isMounted) return;                          // VERIFY: reading .value on JS thread outside render is allowed without warning
    haptics.close();
    animateClose(0);
  }, [isMounted, animateClose]);

  const open = useCallback(() => {
    if (isMounted && !closing.value) return;                          // already open
    if (closing.value) {                                               // reopen while closing: grab it
      cancelAnimation(translateY);
      cancelAnimation(fade);
      closing.value = false;
      fade.value = 1;
      haptics.open();
      translateY.value = withSpring(0, spring.sheetOpen);
      return;
    }
    pendingOpen.current = true;
    setMounted(true);                                                  // onLayout starts the spring
  }, [isMounted]);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const H = e.nativeEvent.layout.height;
    height.value = H;
    if (!pendingOpen.current) return;
    pendingOpen.current = false;
    haptics.open();
    if (reduced) {
      translateY.value = 0;
      fade.value = 0;
      fade.value = withTiming(1, { duration: sheetTuning.reducedFadeMs });
    } else {
      fade.value = 1;
      translateY.value = H;
      translateY.value = withSpring(0, spring.sheetOpen);
    }
  }, [reduced]);

  const gesture = usePanGesture({
    activeOffsetY: [-8, 8],
    failOffsetX: [-24, 24],
    onActivate: () => {
      cancelAnimation(translateY);
      cancelAnimation(fade);
      closing.value = false;                                          // grabbed mid-close: the sheet is open again
      fade.value = 1;
      startY.value = translateY.value;
      pastLine.value = false;
    },
    onUpdate: (e) => {
      const y = rubberBand(startY.value + e.translationY);
      translateY.value = y;
      const line = height.value * sheetTuning.dismissDistance;
      const half = sheetTuning.thresholdHysteresis / 2;
      if (!pastLine.value && y > line + half) {
        pastLine.value = true;
        scheduleOnRN(haptics.threshold);                             // VERIFY: module-level JS function passed to scheduleOnRN from a GH3 UI-thread callback
      } else if (pastLine.value && y < line - half) {
        pastLine.value = false;
        scheduleOnRN(haptics.threshold);
      }
    },
    onDeactivate: (e) => {
      if (e.canceled) {                                                // interrupted: settle open
        translateY.value = withSpring(0, spring.sheetSnapBack);
        return;
      }
      const dismiss = decideRelease(translateY.value, e.velocityY, height.value);   // VERIFY: velocityY present on the deactivate event type
      if (dismiss) {
        scheduleOnRN(haptics.close);
        animateClose(e.velocityY);
      } else {
        scheduleOnRN(haptics.snapBack);
        translateY.value = withSpring(0, { ...spring.sheetSnapBack, velocity: e.velocityY });
      }
    },
  });

  useEffect(() => {
    if (!isMounted) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [isMounted, close]);

  return { isMounted, translateY, height, progress, fade, gesture, onLayout, open, close };
}
```

```tsx
// src/components/BottomSheet/BottomSheet.tsx
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, elevation, palette, radius, space } from '@/theme';
import { sheetTuning } from '@/theme/motion';
import { pl } from '@/copy/pl';
import { IconButton } from '../IconButton';
import type { SheetApi } from './useSheet';

interface BottomSheetProps {
  sheet: SheetApi;
  accessibilityLabel: string;
  children: ReactNode;
}

export function BottomSheet({ sheet, accessibilityLabel, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();

  const backdropStyle = useAnimatedStyle(() => {
    const H = sheet.height.value;
    if (H === 0) return { opacity: 0 };
    return {
      opacity: sheet.fade.value * interpolate(
        sheet.translateY.value, [0, H * 0.85, H], [sheetTuning.backdropMax, 0.08, 0], Extrapolation.CLAMP),
    };
  });
  const sheetStyle = useAnimatedStyle(() => ({
    opacity: sheet.fade.value,
    transform: [{ translateY: sheet.translateY.value }],
  }));

  if (!sheet.isMounted) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={sheet.close}
        accessibilityRole="button"
        accessibilityLabel={pl.sheet.close}
      >
        <Animated.View style={[styles.backdrop, backdropStyle]} />
      </Pressable>
      <GestureDetector gesture={sheet.gesture}>
        <Animated.View
          onLayout={sheet.onLayout}
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          style={[
            styles.sheet,
            { paddingBottom: insets.bottom + space[4] + sheetTuning.overbleed },
            sheetStyle,
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.closeRow}>
            <IconButton icon="x" onPress={sheet.close} accessibilityLabel={pl.sheet.close} />
          </View>
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.scrimBase }, // token '#000000' in colors.ts
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: -sheetTuning.overbleed,
    maxHeight: '88%',                                                   // VERIFY: percentage maxHeight on an absolutely positioned view
    backgroundColor: colors.surfaceRaised,
    borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet,
    paddingHorizontal: space[4], paddingTop: space[2],
    ...elevation.sheet,
  },
  handle: {
    alignSelf: 'center', width: 36, height: 4, borderRadius: radius.pill,
    backgroundColor: palette.grey[300], marginBottom: space[2],
  },
  closeRow: { position: 'absolute', top: space[2], right: space[2], zIndex: 1 },
});
```

```tsx
// src/features/part-sheet/PartSheet.tsx (skeleton)
import { Image } from 'expo-image';
import { Linking, StyleSheet, View } from 'react-native';
import type { Car, EvaluatedPart, Tip, WearPoint } from '@/domain/types';
import { Appear } from '@/components/Appear';
import { Button } from '@/components/Button';
import { StatePill } from '@/components/StatePill';
import { Text } from '@/components/Text';
import { WearBars } from '@/components/WearBars';
import { WearGauge } from '@/components/WearGauge';
import { zoneImages } from '@/data/zoneImages';
import { pl, formatDate, formatPct, formatPln } from '@/copy/pl';
import { stagger } from '@/theme/motion';
import { space } from '@/theme';

interface PartSheetProps {
  part: EvaluatedPart;
  car: Car;
  tip: Tip;
  series: WearPoint[];            // wearSeries(..., [0, 1000, 2000, 3000, 4000, 5000])
}

const CHART_DELAY = stagger.sheetBase + 4 * stagger.sheetStep + 120;

export function PartSheet({ part, tip, series }: PartSheetProps) {
  const { spec, installed, wear, state, type } = part;
  const sourceLine =
    installed.origin === 'factory' ? pl.sheet.sourceFactory(formatDate(installed.installedAt))
    : installed.source === 'order' ? pl.sheet.sourceOrder(formatDate(installed.installedAt))
    : pl.sheet.sourceManual(formatDate(installed.installedAt));

  return (
    <View style={styles.body}>
      <Appear index={0} baseDelay={stagger.sheetBase} stepDelay={stagger.sheetStep}>
        <Text variant="title">{spec.categoryPl}</Text>
        <StatePill state={state} size="md" />
      </Appear>
      <Appear index={1} baseDelay={stagger.sheetBase} stepDelay={stagger.sheetStep} style={styles.row}>
        <WearGauge ratio={wear.ratio} state={state} size={112} delayMs={stagger.sheetBase + 120}
          accessibilityLabel={pl.row.a11y(type.namePl, pl.state[state], formatPct(wear.ratio))} />
        <View style={styles.facts}>
          <Text variant="caption" tone="secondary">{pl.dashboard.fitment}</Text>
          <Text variant="body">{sourceLine}</Text>
          <Text variant="bodyStrong">
            {pl.sheet.price(formatPln(spec.priceRangePln[0]), formatPln(spec.priceRangePln[1]))}
          </Text>
        </View>
      </Appear>
      <Appear index={2} baseDelay={stagger.sheetBase} stepDelay={stagger.sheetStep} style={styles.row}>
        <Image source={zoneImages[type.zone]} style={styles.image} contentFit="cover" transition={250} />
        <View style={styles.facts}>
          <Text variant="overline" tone="muted">{pl.sheet.tipTitle}</Text>
          <Text variant="body">{tip.textPl}</Text>
        </View>
      </Appear>
      <Appear index={3} baseDelay={stagger.sheetBase} stepDelay={stagger.sheetStep}>
        <Text variant="heading">{pl.sheet.chartTitle}</Text>
        <WearBars
          points={series.map((p, i) => ({ label: pl.sheet.chartLabels[i], ratio: p.ratio, state: p.state }))}
          delayMs={CHART_DELAY}
          markerLabel={pl.sheet.chartMarker}
          accessibilityLabel={pl.sheet.chartTitle}
        />
      </Appear>
      {spec.autofixerCategoryUrl !== null && (
        <Appear index={4} baseDelay={stagger.sheetBase} stepDelay={stagger.sheetStep}>
          <Button label={pl.sheet.cta} onPress={() => {
            Linking.openURL(spec.autofixerCategoryUrl!).catch((e: unknown) => {   // non-null: checked in the condition above
              console.error('[PartSheet] openURL failed', e);
            });
          }} />
        </Appear>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[4] },
  row: { flexDirection: 'row', gap: space[4], alignItems: 'center' },
  facts: { flex: 1, gap: space[1] },
  image: { width: 88, height: 88, borderRadius: 12 },
});
```

Notes for S7/S8: the `!` in the CTA must be replaced by narrowing into a local `const url = spec.autofixerCategoryUrl` before the JSX (project rule: no `!` without reason). The sheet content remounts on every open (PartSheetProvider renders `PartSheet` only while `isMounted`, keyed by `openCount`), so `Appear` replays without a trigger prop. Haptics for open/close live only in `useSheet`; callers never fire them.

## 8. Test plan

Runner: `npx expo install jest-expo jest @types/jest -- --dev` (Expo docs "Unit testing"; **VERIFY** the command form for SDK 58), `jest.config.js` `{ preset: 'jest-expo', roots: ['<rootDir>/src/domain'] }`, script `"test": "jest"`. Domain imports are relative, so no alias mapper is needed. Target: whole suite under 5 s.

Each test names the breakage it catches (skill `meaningful-tests`; no tests on copy, colours, counts of JSON entries).

| File | Test | Catches |
|---|---|---|
| wear.test | km-only part (pads) ignores age: very old install, low km -> ratio from km | time ratio computed for a `months: null` part |
| wear.test | time-only part (brake fluid) ignores km | km ratio computed for a `km: null` part |
| wear.test | ratio is the max of km and time; `drivenBy` names the larger | `min` instead of `max`, or `drivenBy` inverted |
| wear.test | mileage below `installedAtKm` gives usedKm 0, not negative | negative wear after an odometer correction |
| wear.test | `kmLeft`/`monthsLeft` never negative past the limit | "zostało -3 000 km" on overdue parts |
| wear.test | spec with both nulls throws | silent 0% wear on broken data |
| wear.test | partState at the boundaries: 0.0999 new, 0.1 ok, 0.6999 ok, 0.7 dueSoon, 0.9999 dueSoon, 1.0 replace (important), 1.0 urgent (critical) | off-by-one thresholds, critical not escalated |
| wear.test | monthsBetween across a leap day and month ends matches days/30.4375 | calendar-month arithmetic drift |
| ranking.test | urgent critical part ranks above a replace comfort part with a higher ratio (Octavia pads vs cabin filter) | sort by ratio only |
| ranking.test | equal state: critical before important; equal criticality: higher ratio first | missing tie-breakers |
| ranking.test | sortByUrgency does not mutate its input | in-place sort corrupting memoised state |
| ranking.test | pickNextAction: all ok/new -> healthy with the highest-ratio part; empty -> healthy, null | hero shows an OK part as "Wkrótce", or crashes on empty |
| ranking.test | summarizeHealth: one urgent -> critical; dueSoon only -> attention | overall status ignoring a state |
| ranking.test | nextPartInZone: first tap -> most urgent of the zone; tap again -> next; wraps; zone without parts -> null | second tap stuck on the same part, crash on empty zone |
| ranking.test | zoneStates picks the worst state per zone | 3D marker showing the best instead of the worst part |
| tips.test | randomTip never returns `previousId` over 200 calls with a seeded `random` covering 0 and 0.999 | repeat on next open; index overflow at random()≈1 |
| tips.test | pool of 1 returns it; empty pool throws | infinite loop / undefined tip |
| tips.test | tipsForZone includes generic tips and excludes other zones | brake tip shown on the battery |
| evaluate.test | real JSON: each demo car evaluates without throwing | broken reference after a data edit (the live-extension trap) |
| evaluate.test | demo states: Octavia next = urgent pads; Golf next = dueSoon timing belt, no replace/urgent; C-HR healthy, wipers new; C-HR at +5 000 km has dueSoon parts; Golf at +20 000 km next = replace spark-plugs | data edits silently changing the three demo variants |
| evaluate.test | unknown partSpecId throws with the id in the message | silent drop of a part |

Mutation check (test-checker, once at the end): flip `>=` to `>` in partState, swap max/min in computeWear, drop the criticality tie-breaker, remove the previous-tip filter. Each must turn the suite red.

## 9. Risks and the first 20 minutes on the emulator

Verification order (conductor or S1/S3 builder, AVD `Medium_Phone_API_36.1`):

1. `adb shell settings get global animator_duration_scale` = `1.0` (else reduced motion kicks in and springs "do nothing").
2. `npx expo start`, `a`: Expo Go SDK 58 installs and the scaffold renders with Montserrat.
3. Dev-kit route: a Button press scales (Reanimated works); a box under `usePanGesture` follows the finger (GH3 works).
4. `haptics.select()` on API 36: `performAndroidHapticsAsync(Segment_Tick)` resolves without throwing; HapticIndicator shows the pill.
5. `npm test` runs (jest-expo).
6. 3D go/no-go, section 6.5.

| Risk | Probability | Mitigation |
|---|---|---|
| expo-gl "WebGL 1" in Expo Go binary | medium | glCompat workaround or dev build, decided at minute 8 |
| 3D eats the budget | high | 3D is wave 3, after dashboard and sheet work; list mode is complete on its own |
| AVD reports weak device -> list by default | medium | AVD RAM 4 GB for recording, or manual switch |
| Hermes `Intl` `pl-PL` grouping | low | formatter fallback in pl.ts |
| GH3 + r3f touch conflict on Canvas | medium | GH tap + manual raycast, r3f pointer events unused |
| JS-thread read of `yaw.value` each frame warns | low | mirror to ref |
| Missing zone images | certain today | produce before S8 (top of file) |
| Layout animations + many siblings jank in dev mode | medium | judge with `npx expo start --no-dev --minify`; max ~10 animated rows |
| Expo template change (`reset-project` script) | low | S1 scaffolds `blank-typescript` and adds `expo-router` by hand if needed |

## 10. Slicing for builders

Budget: 120 minutes of wall clock for the candidate. Slices in one wave run in parallel; files never overlap within a wave. Every builder brief gets: this file path + its slice, its files only, the interfaces it consumes verbatim from sections 2/4/5/7, `CLAUDE.md`, the sentence "if the cause is on a library or someone else's side, do not work around it, stop and describe it", and the report path. Model: Sonnet, effort medium, unless stated. No checker on a slice unless named.

No barrel files: import components by path (`@/components/Button`), so parallel slices never edit a shared index.

Dependencies (S1 installs all of them with `npx expo install` unless pinned): `expo-router`, `react-native-reanimated`, `react-native-worklets`, `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-screens`, `react-native-svg`, `expo-haptics`, `expo-image`, `expo-font`, `@expo-google-fonts/montserrat`, `@expo/vector-icons`, `expo-device`, `expo-gl`, `expo-asset`, `expo-file-system`; npm pinned: `three@0.187.0`, `@react-three/fiber@9.8.2`, `@react-three/drei@10.7.9`; dev: `jest-expo`, `jest`, `@types/jest`, `@types/three@0.187.0`. Not used: gorhom bottom-sheet, victory-native, Skia, react-native-webview.

| Slice | Wave | Files | Lines (code/tests) | Model | Checkers |
|---|---|---|---|---|---|
| S1 Scaffold + contracts | 1a | config (`package.json`, `app.json`, `tsconfig.json` with `@/*` -> `src/*`, `metro.config.js`, `jest.config.js`), `app/_layout.tsx` (fonts, GH root, SafeArea, Stack; provider slots commented as S8), `app/index.tsx` + `app/inspect.tsx` placeholders, `src/theme/*` (6), `src/copy/pl.ts`, `src/domain/types.ts`, `src/lib/haptics/{haptics,index}.ts`, `src/components/Appear.tsx`, `src/features/car3d/CarView3D.tsx` **stub** (props contract 6.1; calls `onGlError(new Error('3D not built'))` in an effect) | ~600 / 0, mostly verbatim | Sonnet | none: verbatim tokens/types/config, checked by typecheck and emulator smoke |
| S0 Zone images | 1b | `assets/images/zones/{wheels,brakes,engine,filters,battery,wipers,suspension}.png` | 7 images | Sonnet with the `image-gen` skill | none: Stas looks at them (open question 1) |
| S2 Kit | 1b | `src/components/{Screen,Text,Card,Button,IconButton,StatePill,ListRow,SectionHeader,HapticIndicator}.tsx`, `app/dev-kit.tsx`, one line in `app/_layout.tsx` mounting HapticIndicator | ~450 / 0 | Sonnet | wave-1 review |
| S3 3D go/no-go | 1b | `app/dev-3d.tsx`, `src/features/car3d/glCompat.ts` (only if needed) | ~120 / 0 | Sonnet | none: result is a go/no-go line |
| Review | after 1b | conductor: `unslop` review + front-end review on dev-kit screenshots and S2 files; fixes by one surgical builder | — | Sonnet | — |
| S4 Controls | 2 | `src/components/{Dropdown,SegmentedControl}.tsx`, `app/dev-controls.tsx` | ~220 / 0 | Sonnet | none |
| S5 Domain + tests | 2 | `src/domain/{dates,wear,ranking,zones,tips,evaluate}.ts`, `src/domain/__tests__/*` (4) | ~230 / ~330 | Sonnet | test-checker once at the end (core logic) |
| S6 Data | 2 | `src/data/{cars,part-types,part-specs,installed-parts,tips}.json`, `src/data/{garage,bodyTypes,zoneImages}.ts` | ~520 JSON / 0 | Sonnet | none: S5's evaluate.test asserts the demo states |
| S7 Bottom sheet + charts | 2 | `src/components/BottomSheet/{useSheet,sheetPhysics,BottomSheet}.ts(x)`, `src/components/{WearGauge,WearBars}.tsx`, `app/dev-sheet.tsx` | ~420 / 0 | Sonnet | code-checker, angle: sheet state races (grab mid-close, reopen while closing, double haptics, unmount) |
| S8 State + PartSheet + PartRow | 3 | `src/state/{garageReducer,GarageProvider}.ts(x)`, `src/features/part-sheet/{PartSheetProvider,PartSheet}.tsx`, `src/features/parts-ui/PartRow.tsx`, `app/_layout.tsx` (wire providers) | ~360 / 0 | Sonnet | none |
| S9 Dashboard | 3 | `src/features/dashboard/{DashboardScreen,CarPicker,HealthSummary,NextActionCard,MileageForecast,TopParts}.tsx`, `app/index.tsx` | ~400 / 0 | Sonnet | spec-checker against 5.2 (variants, copy, haptics) |
| S10 Inspect | 3 | `src/features/inspect/{InspectScreen,PartsList,useDefaultInspectMode}.ts(x)`, `app/inspect.tsx` | ~260 / 0 | Sonnet | none |
| S11 3D view | 3 | `src/features/car3d/{CarView3D,CarScene,picking,cameraFocus,GlErrorBoundary}.ts(x)` (replaces the S1 stub) | ~380 / 0 | Sonnet | none; skipped on no-go (stub stays, list mode + notice) |
| S12 Polish + README | 4 | `README.md`, delete `app/dev-*.tsx`, a11y and reduced-motion pass across features, `CLAUDE.md` registry check | ~200 / 0 | Sonnet | none |

Wave dependencies: S1 first. S0, S2, S3 in parallel (S2 uses haptics + Appear + theme from S1). Review. S4, S5, S6, S7 in parallel (disjoint files; S6 needs only `types.ts`; S7 needs IconButton from S2). Wave 3 has an order: S8 and S11 start together; S9 and S10 start when S8 is accepted (they import PartRow, `useGarage`, `usePartSheet`, so their `tsc` needs S8 on disk). S11 needs only the S1 stub contract.

Haptic overlap: Button/IconButton fire `tap` on press-in; `open`/`close` fire on release or after layout, normally >40 ms later, so the throttle does not swallow them. If a recording shows a lost haptic, raise the throttle check per kind, not globally.

Done criteria and checks:

- S1: `npx tsc --noEmit` clean; Expo Go renders the placeholder in Montserrat on the AVD; `npm test` runs; first-20-minutes items 1, 2, 4 (haptics call resolves).
- S0: 7 PNG files, 512x512, under 150 KB each, one consistent style, no text or logos in the image.
- S2: dev-kit shows every component and variant, each press shows the HapticIndicator pill; `grep -nE '#[0-9A-Fa-f]{3,8}' src/components src/features` empty; typecheck clean.
- S3: report states go or no-go with the exact error text.
- S4: dev-controls shows both controls; change fires `select`; thumb springs.
- S5: `npm test` green with every row of section 8; `grep -rnE "from '(react|react-native|expo)" src/domain` empty.
- S6: S5's evaluate tests green once both land; typed JSON import compiles.
- S7: on `app/dev-sheet.tsx`: spring open with small overshoot, threshold tick each way once, flick down closes, upward flick snaps back, backdrop tap and Android back close, grab mid-close works, reopen after close shows a fresh mount; WearGauge and WearBars animate.
- S8: `usePartSheet().open(id)` from both routes opens one sheet with a different tip each time.
- S9: three cars show three variants; Golf +20 tys. shows the replace variant; forecast reorders top parts with a spring; drawer button and entry card work.
- S10: list mode shows every part tinted by state; with the S1 stub, 3D mode falls back to list with the notice; toggle fires `select`.
- S11: zones tinted, tap opens the sheet and focuses the camera, pan orbits; overview framing shows the whole car in portrait (tune fov/distance on device).
- S12: README sections (run, decisions, motion tokens, haptics table, cut list, production data note); `npm test` + `tsc` green.

Minutes (wall clock, parallel builders, including acceptance and checker time):

| Wave | Minutes | Cumulative |
|---|---|---|
| 1a S1 | 15 | 15 |
| 1b S0 + S2 + S3 | 20 | 35 |
| Review + fixes | 10 | 45 |
| 2 S4 + S5 + S6 + S7 (+ code-checker on S7) | 25 | 70 |
| 3a S8 + S11 start; 3b S9 + S10 after S8 (+ spec-checker on S9) | 35 | 105 |
| 4 S12 + test-checker + recording | 15 | 120 |

### Cut line (from critique.md section 4, adjusted to the two-screen scope)

Must ship: scaffold + tokens + Montserrat; domain + tests; JSON for 3 cars; dashboard with all four hero variants, forecast reorder, top parts, drawer button; custom sheet with spring, gesture dismiss, threshold haptic, backdrop, stagger; PartSheet with random no-repeat tip, real image, WearBars, gauge; haptics wrapper + dev pill; inspect list mode; reduced motion + a11y labels + sheet close button; README.

Ships if go/no-go passed and wave 3 starts by minute 75: 3D mode (S11). Otherwise 3D goes to README "next steps" and the inspect screen shows list mode with the GL notice path intact.

Stretch, in order: gauge count-up (TextInput animatedProps, 10-minute timebox); stack depth-scale effect behind the sheet; `frameloop="demand"`; cost forecast line (critique A6); reorder previously bought part (A10); dark mode via tokens.

### 10.1 Binding clarifications (after skeleton review 2)

- `FeatherName` lives in `src/theme/icons.ts` (S1): `export type FeatherName = keyof typeof Feather.glyphMap;` (import `Feather` from `@expo/vector-icons`). `stateStyle.ts` (S1) holds both the state map (section 4) and `zoneIcon: Record<PartZone, FeatherName>` (icons listed under PartRow). Chart colours (`chart` object, brand.md section 4) go in `colors.ts` (S1).
- `BODY_TYPES` model files: hatchback -> `hatchback-sports.glb`, sedan -> `sedan.glb`, suv -> `suv.glb`. The SUV's extra `wheel-back` (spare wheel) node is ignored: not a hit target, not tinted.
- JSON typing without casts: `tsconfig.json` has `resolveJsonModule: true` (S1). `src/data/garage.ts` exports `parseGarage(raw: { cars: unknown; partTypes: unknown; specs: unknown; installed: unknown; tips: unknown }): Garage`, a hand-written validator that narrows each field (`typeof`, literal checks against the unions) and throws `Error('Invalid <file>[<index>].<field>')` on bad data; `loadGarage()` calls it with the five imported JSON values. No `as`, no new dependency.
- Reducer: `setInspectMode` with `'3d'` while `glFailed` is true behaves like `retryGl`. `InspectMode` is decided synchronously: `GarageProvider` computes the initial `inspectMode` once with `defaultInspectMode()` from `useDefaultInspectMode.ts` (expo-device values are constants, no async), so `inspectMode` is never `null`; drop the `null` from the type.
- Dashboard "Wszystkie części" dispatches `setInspectMode('list')` then `router.push('/inspect')`. The entry card pushes without changing the mode.
- PartRow subtitle: `wear` part always; left part = `formatKm(kmLeft)` when `drivenBy === 'km'` and `kmLeft > 0`, `leftMonths(round(monthsLeft))` when `drivenBy === 'time'` and `monthsLeft > 0`, omitted when the part is overdue (`ratio >= 1`).
- PartSheetProvider duties: owns `useSheet`, `lastTipIdRef`, `openCount`, the current `{ partId, tip }`; on open computes `series` with `wearSeries` for offsets `[0, 1000, 2000, 3000, 4000, 5000]` at `useGarage().mileageKm`; renders `<BottomSheet>` with `<PartSheet key={openCount}>` while mounted; clears `selectedPartId` only on car change (not on close).
- Inspect list stagger uses `stagger.listBase` / `stagger.listStep` tokens (not 60/40).
- Drawer template fixes for S7: in `BottomSheet`, destructure `const { translateY, height, fade } = sheet;` before `useAnimatedStyle` so the worklet captures only shared values; in `onActivate` set `pastLine.value = translateY.value > height.value * sheetTuning.dismissDistance` (no spurious tick when grabbing mid-close); in `open()` treat `!isMounted` as the only "start fresh" condition and rely on `pendingOpen`, so an open in the frame after `finishClose` still mounts.

## 11. Open questions and assumptions

1. **Part images do not exist** (top of file). Who produces 7 zone images, and in which style?
2. C-HR healthy variant changes the cars.md data: battery replaced 2024-10-02 via Autofixer order (OK instead of 95% due soon) and wipers ordered 2026-11-24 (Nowa). decisions.md says "keep the mostly healthy demo state"; this keeps it healthy with forecast-driven "due soon". Confirm.
3. Lights hotspot from decisions.md is dropped: cars.md has no lights data. Adding it means a part type, specs and installed entries per car.
4. Four parts dropped from cars.md (rear pads, coolant, clutch, e-CVT fluid) to keep zones clean. Confirm, or map them to zones (brakes, engine, engine, engine).
5. The project folder is not a git repository. The AI-workflow grade benefits from commit history; whether to `git init` and commit per wave is Stas's call.
6. `InstalledPart` keeps `origin` (factory/replaced) next to the required `source` (order/manual): factory parts get `source: 'manual'`.
7. Theme is light only (brand.md light tokens); dark mode is stretch.
8. Assumed: Expo Router stack with two routes is enough navigation; no tabs.
9. `BodyType` has no `van`: no demo car uses it. Adding it is the planned live-extension example (union member + `BODY_TYPES` entry, hotspots tuned from `van.glb`).
10. Camera overview numbers are first guesses; at fov 35 in portrait the car may clip at the sides. Tune distance on device in S11.
11. S0 images by `image-gen` are an assumption about the source; Stas may prefer real photos.
