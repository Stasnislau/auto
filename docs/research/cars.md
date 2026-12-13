# Autofixer take-home: demo cars, wear-part catalogue and data schema

- Work started: 2026-12-13 19:26 CET
- Work finished: 2026-12-13 19:32 CET
- Method: public pages fetched with GET only (pl.autofixer.com category pages, autokarma.pl service tables, autokatalog.pl ranking) plus web-search snippets. Nothing submitted.
- Legend: **[OEM]** = manufacturer schedule as reported by a secondary source, **[REC]** = recommended/shortened interval (workshop practice), **[IND]** = typical industry range (no schedule exists). **[DEMO]** = invented value for the demo, not real car history.
- Caveat on sources: most per-car intervals come from autokarma.pl tables, a commercial aggregator whose "OEM" column is not verified against Skoda/VW/Toyota service books (it even lists spark plugs for the diesel, with price 0). I treat the numbers as plausible planning values. Where two sources disagree I say so. Anything marked "assumption" is my inference.

## 1. The three cars and why

| | Car A | Car B | Car C |
|---|---|---|---|
| Car | Skoda Octavia III (5E) 2.0 TDI 150 PS | VW Golf VII (5G) 1.4 TSI 125 PS | Toyota Corolla E210 1.8 Hybrid 122 PS |
| Role | older diesel estate/liftback, high mileage | mid-age petrol compact | newer full hybrid |
| Drivetrain | diesel, 6-speed manual (clutch, dual-mass flywheel, DPF) | petrol turbo, 6-speed manual, **timing belt** | petrol-electric, e-CVT (no clutch, no starter, no timing belt, 12V + hybrid battery) |
| Demo state | **overdue safety-critical part** (front brake pads) | **a couple due soon** (timing belt, brake fluid, spark plugs) | **mostly healthy** (one soon: original 12V battery) |

Why these (popularity in Poland, public data):

- Corolla and Octavia are the two best-selling models in Poland by new registrations in 2025: Corolla 23,468, Octavia 21,120. Source: https://autokatalog.pl/blog/2026/najpopularniejsze-samochody-w-polsce-ranking-marek-i-modeli-2025-rok (fetched). The Corolla E210 hybrid is the dominant powertrain of that model, so in a few years it is the common used car too.
- Octavia III 2.0 TDI is the typical high-mileage Polish diesel: the generation was sold 2012-2020, so cars are 6-14 years old and 150-300k km, exactly the audience that buys parts. Source for age/popularity of the model: the same ranking; the diesel share is my assumption.
- Golf VII: not in the 2025 new-car top 10, but a web search on 2026-12-13 returned (summary only, not fetched in full) that Golf is the most imported used car in 2025 and among the top five used cars in Poland (CARFAX, July 2026: Astra, Golf, BMW 3, A4, Octavia). Treat as "reported, re-check before citing". Search entry point: https://www.autocentrum.pl/publikacje/badania-raporty-i-analizy/rynek-aut-uzywanych-w-polsce-w-2025-roku-w-pigulce-najwazniejsze-trendy-i-wnioski/
- Deliberate differences: fuel (diesel/petrol/hybrid), age (11/10/4.7 years), belt vs chain vs no belt, clutch vs none, spark plugs vs fuel filter vs neither. This stress-tests the "which parts apply to this car" logic.

Engine facts used (secondary source autokarma.pl, per-car pages): Octavia CRLB 2.0 TDI EA288, oil ~4.6 l VW 507.00 5W-30; Golf CZCA EA211 1.4 TSI 125 PS, oil ~4.0 l VW 502.00/504.00 5W-30; Corolla 2ZR-FXE 1.8 Hybrid, oil ~4.2 l 0W-16/0W-20, timing chain, e-CVT oil 3.6 l Toyota ATF WS.

Known conflicts between sources (worth a remark in the submission):

- Octavia 2.0 TDI timing belt: autokarma lists 210,000 km for the 150 PS manual, another Polish page says tensioner problems often force replacement near 150,000 km, a third lists 150,000 km / 5 years for the DSG. I plan with 150,000 km / 60 months **[REC]** and keep 210,000 as the OEM figure.
- Golf 1.4 TSI timing belt: autokarma lists 210,000 km (VW) / 150,000 km recommended; another garage site says 120,000 km or 6 years. I use 150,000 km / 72 months **[REC]**.
- Corolla engine oil: autokarma lists 30,000 km (Toyota) vs 15,000 km recommended; a second page says 10,000 km. Toyota Europe commonly states 15,000 km / 12 months for hybrids (from memory, not verified here, assumption). I use 15,000 km / 12 months.
- Corolla spark plugs: autokarma says 60,000 km (Toyota). Iridium plugs often run longer in practice (assumption); I keep 60,000 km because it is the only sourced number.
- Brake pad life on the hybrid: regenerative braking makes pads last much longer than on the ICE cars. autokarma's generic 40,000 km is not used for the Corolla; I use 80,000 km **[IND]** (assumption, flagged).

## 2. Schema (TypeScript)

Principle: three files, three kinds of knowledge. `PartSpec` is catalogue knowledge (true for every car of that fitment, belongs to the parts database in production). `Car` is the vehicle. `InstalledPart` is this car's instance: only a pointer to the spec plus when/at what km it was installed. **Wear is never stored**; it is derived.

```ts
type ISODate = string; // "2026-04-20"

type Criticality = 'critical' | 'important' | 'comfort';
// critical:  failure endangers safety or stops the car without warning (brakes, tyres, timing belt)
// important: skipping it causes costly damage or an inspection failure (oil, fuel filter, coolant, battery, shocks)
// comfort:   convenience / efficiency (cabin filter)

type Repairability = 'replace_only' | 'repairable' | 'diy_friendly';
// replace_only: swap the whole part; repairable: sub-components can be fixed or replaced separately;
// diy_friendly: a careful owner can do it (use diyDifficulty for how hard)

type DrivetrainKind = 'ice' | 'hybrid';
type LifespanBasis = 'oem' | 'recommended' | 'industry';

interface Lifespan {
  km: number | null;          // planning interval used for wear; null = not distance based
  months: number | null;      // planning interval used for wear; null = not time based
  basis: LifespanBasis;       // where km/months come from
  oemKm?: number | null;      // manufacturer figure when it differs from the planning figure
  oemMonths?: number | null;
  kmRange?: [number, number]; // typical industry spread, for UI "usually lasts X to Y"
  note?: string;
}

interface ExampleListing {
  shop: string;               // "pl.autofixer.com", "nonpaints.com", ...
  title: string;
  url: string;
  pricePln: number | null;    // price seen on the page on 2026-12-13, incl. VAT
  fitmentVerified: false;     // always false in this research: example of the category, not matched to the VIN
}

interface PartSpec {
  id: string;                 // "oct3-tdi-brake-pads-front"
  carId: string;              // catalogue fitment; in production this becomes a fitment/engine-code key
  partKey: string;            // shared across cars: "brake-pads-front", "engine-oil-service"
  categoryPl: string;         // as on pl.autofixer.com where it exists
  categoryEn: string;
  autofixerCategoryUrl: string | null;
  lifespan: Lifespan;
  wearSigns: string[];        // what the driver notices
  repairability: Repairability;
  diyDifficulty: 1 | 2 | 3 | 4 | 5;
  criticality: Criticality;
  priceRangePln: [number, number]; // part only, no labour, incl. VAT
  priceUnit: string;          // "piece", "axle set", "pair", "5 l"
  priceBasis: 'autofixer-listing' | 'other-shop' | 'estimate';
  exampleListing: ExampleListing | null;
}

interface Car {
  id: string;
  make: string;
  model: string;
  generation: string;         // "III (5E)"
  generationYears: [number, number | null]; // production span, null = still produced
  bodyType: string;
  firstRegistration: ISODate; // DEMO
  engine: { code: string; label: string; displacementCc: number; powerKw: number; powerPs: number };
  fuel: 'diesel' | 'petrol' | 'hybrid';
  gearbox: string;
  drivetrain: DrivetrainKind;
  mileageKm: number;          // DEMO, as of mileageAsOf
  mileageAsOf: ISODate;       // DEMO
}

interface InstalledPart {
  id: string;
  carId: string;
  partSpecId: string;
  installedAt: ISODate;       // DEMO; for factory parts = first registration
  installedAtKm: number;      // odometer at installation; 0 for factory parts. DEMO
  origin: 'factory' | 'replaced';
}
```

Derived wear (do this in a pure function, tested; not in the JSON):

```ts
function wear(car: Car, spec: PartSpec, ip: InstalledPart, today: Date) {
  const usedKm = car.mileageKm - ip.installedAtKm;   // clamp at 0
  const ageMonths = monthsBetween(ip.installedAt, today);
  const kmRatio = spec.lifespan.km ? usedKm / spec.lifespan.km : 0;
  const timeRatio = spec.lifespan.months ? ageMonths / spec.lifespan.months : 0;
  const ratio = Math.max(kmRatio, timeRatio);         // whichever limit hits first
  const state = ratio >= 1 ? 'overdue' : ratio >= 0.7 ? 'soon' : 'ok';
  return { ratio, state, drivenBy: kmRatio >= timeRatio ? 'km' : 'time' };
}
// "most urgent part" for the CTA: sort by state (overdue > soon > ok), then criticality
// (critical > important > comfort), then ratio descending; take the first.
```

Notes for the schema:

- `mileageKm` is a snapshot at `mileageAsOf`. The app should either extrapolate (assumption: add average km/day since `mileageAsOf`) or show the date; wear by time keeps moving on its own, wear by km does not unless the driver updates the odometer.
- Time and distance both matter for most parts; a part with `months: null` (pads, discs, clutch) wears by km only, a part with `km: null` (brake fluid, battery, wipers) by time only.
- Demo `installedAt` values are fixed dates; the states in this file are computed against **2026-12-13**. If the app runs later, either pin a demo clock (recommended) or the states will drift.
- Production note: split `PartSpec` into a shared `PartType` (category, wearSigns, repairability, criticality) and a per-fitment `PartFitment` (lifespan, price, listing). Kept flat here so the take-home loads from three JSON files.

## 3. Part catalogue per car (research result)

Table shows the planning lifespan used for wear, the OEM figure or typical range where known, and two of the wear signs (all signs are in the JSON). "OEM" for brake pads/discs is the aggregator's column, not a real manufacturer schedule; those rows are basis `industry`. Prices are PLN incl. VAT, **part only, no labour**. `priceBasis`: `autofixer-listing` = range anchored by listings seen on pl.autofixer.com on 2026-12-13; `other-shop` = anchored by another Polish shop or snippet; `estimate` = my estimate, no listing found. Example listings are examples of the category, **not fitment-checked** against these exact cars.


### Skoda Octavia III (5E) 2.0 TDI

| Category (PL / EN) | Lifespan used | OEM / range | Basis | Wear signs | Repair, DIY 1-5 | Criticality | Part price PLN | Example listing |
|---|---|---|---|---|---|---|---|---|
| Olej silnikowy i filtr oleju / Engine oil and oil filter | 15,000 km / 12 mo | OEM 30,000 km; OEM 12 mo | recommended | Service reminder on the dashboard; Dark, gritty oil on the dipstick | diy_friendly, 2 | important | 270-390 per 4.6 l 5W-30 VW 507.00 + filter (other-shop) | [nonpaints.com](https://www.nonpaints.com/pl/castrol-edge-5w30-ll-olej-silniowy-5-litrow) 293.08 |
| Filtr powietrza / Air filter | 30,000 km / 24 mo | OEM 60,000 km | recommended | Sluggish acceleration; Fuel consumption creeps up | diy_friendly, 1 | important | 40-110 per piece (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/filtr-powietrza-c-35-154-mann-filter-51879-564426) 52.64 |
| Filtr kabinowy / Cabin (pollen) filter | 15,000 km / 12 mo | OEM 30,000 km | recommended | Musty smell from the vents; Weak airflow | diy_friendly, 1 | comfort | 30-120 per piece (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/filtr-kabinowy-k-1210a-filtron-429259-2309223) 34.64 |
| Filtr paliwa / Fuel filter | 60,000 km / 48 mo | OEM 60,000 km | oem | Hard starting; Power loss under load | replace_only, 3 | important | 65-290 per piece (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/filtr-paliwa-pe-8169-filtron-716111-2317031) 67.71 |
| Klocki hamulcowe przód / Front brake pads | 40,000 km | OEM 60,000 km; typ. 30-60k km | industry | Squealing or grinding when braking; Brake wear warning light | replace_only, 3 | critical | 90-330 per axle set (estimate) | none |
| Tarcze hamulcowe przód / Front brake discs | 90,000 km | OEM 120,000 km; typ. 60-120k km | industry | Steering wheel or pedal vibration when braking; Visible grooves or a raised lip on the edge | replace_only, 3 | critical | 180-600 per pair (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/tarcza-hamulcowa-przod-wentylowana-df4183-trw-344102-3039318) 127.18 |
| Klocki hamulcowe tył / Rear brake pads | 80,000 km | typ. 50-120k km | industry | Scraping noise from the rear; Brake wear warning light | replace_only, 3 | critical | 70-200 per axle set (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/klocki-hamulcowe-tyl-p-85-020-brembo-923974-515152) 72.94 |
| Płyn hamulcowy / Brake fluid | 24 mo | OEM 36 mo | recommended | No obvious sign early on; moisture content found with a tester; Spongy pedal late in the process | replace_only, 3 | critical | 25-60 per 1 l DOT 4 (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/15cd1a-castrol-plyn-hamulcowy-2344842-4642049) 51.10 |
| Zestaw rozrządu z pompą wody / Timing belt kit with water pump | 150,000 km / 60 mo | OEM 210,000 km | recommended | Usually none before failure; Ticking from the front of the engine | replace_only, 5 | critical | 400-1300 per kit with water pump (estimate) | [pl.autofixer.com](https://pl.autofixer.com/produkt/zestaw-rozrzadu-pompa-wodna-530-0550-32-ina-397033-269290) 510.94 |
| Płyn chłodniczy / Coolant | 120,000 km / 60 mo | OEM 240,000 km | recommended | Level drops or fluid colour fades or turns brown; Overheating | replace_only, 2 | important | 30-90 per 5 l (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/plyn-chlodniczy-172006-febi-bilstein-1148764-2259017) 73.38 |
| Zestaw sprzęgła / Clutch kit (with flywheel) | 200,000 km | typ. 150-260k km | industry | Slipping in higher gears under load; High bite point or judder when pulling away | repairable, 5 | important | 1300-2800 per kit with dual-mass flywheel (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/zestaw-sprzegla-kolo-zamachowe-sruby-wysprzeglik-600-0197-00-luk-58780-2665727) 1599.75 |
| Amortyzatory przód / Front shock absorbers | 100,000 km | typ. 80-150k km | industry | Oil leak on the damper body; Car dives or bounces after bumps | replace_only, 4 | important | 110-640 per piece (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/amortyzator-lewy-przod-gazowy-22-247070-bilstein-634975-3255429) 340.68 |
| Pióra wycieraczek / Wiper blades | 12 mo | - | industry | Streaks or smears on the glass; Squeaking or chattering | diy_friendly, 1 | important | 40-140 per set of 2 (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/pioro-wycieraczki-bezprzegubowe-119297-swf-94258-1574280) 131.73 |
| Opony / Tyres | 45,000 km / 72 mo | typ. 35-60k km | industry | Tread depth below 3 mm (legal minimum 1.6 mm); Cracks in the sidewall or tyre older than 6 years | repairable, 4 | critical | 260-520 per piece (other-shop) | none |

### Volkswagen Golf VII (5G) 1.4 TSI

| Category (PL / EN) | Lifespan used | OEM / range | Basis | Wear signs | Repair, DIY 1-5 | Criticality | Part price PLN | Example listing |
|---|---|---|---|---|---|---|---|---|
| Olej silnikowy i filtr oleju / Engine oil and oil filter | 15,000 km / 12 mo | OEM 30,000 km; OEM 24 mo | recommended | Service reminder on the dashboard; Dark, gritty oil on the dipstick | diy_friendly, 2 | important | 260-370 per 4.0 l 5W-30 VW 504.00 + filter (other-shop) | [nonpaints.com](https://www.nonpaints.com/pl/castrol-edge-5w30-ll-olej-silniowy-5-litrow) 293.08 |
| Filtr powietrza / Air filter | 30,000 km / 24 mo | OEM 60,000 km | recommended | Sluggish acceleration; Fuel consumption creeps up | diy_friendly, 1 | important | 40-110 per piece (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/filtr-powietrza-c-35-154-mann-filter-51879-564426) 52.64 |
| Filtr kabinowy / Cabin (pollen) filter | 15,000 km / 12 mo | OEM 30,000 km | recommended | Musty smell from the vents; Weak airflow | diy_friendly, 1 | comfort | 30-120 per piece (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/filtr-kabinowy-k-1210a-filtron-429259-2309223) 34.64 |
| Świece zapłonowe / Spark plugs | 45,000 km / 60 mo | OEM 60,000 km | recommended | Rough idle; Misfires under load or engine warning light | replace_only, 2 | important | 35-210 per set of 4 (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/swieca-zaplonowa-0-242-135-554-bosch-690477-128467) 51.64 |
| Klocki hamulcowe przód / Front brake pads | 40,000 km | typ. 30-60k km | industry | Squealing or grinding when braking; Brake wear warning light | replace_only, 3 | critical | 90-300 per axle set (estimate) | none |
| Tarcze hamulcowe przód / Front brake discs | 90,000 km | typ. 60-120k km | industry | Steering wheel or pedal vibration when braking; Visible grooves or a raised lip on the edge | replace_only, 3 | critical | 180-600 per pair (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/tarcza-hamulcowa-przod-wentylowana-df4183-trw-344102-3039318) 127.18 |
| Płyn hamulcowy / Brake fluid | 24 mo | OEM 36 mo | recommended | No obvious sign early on; moisture content found with a tester; Spongy pedal late in the process | replace_only, 3 | critical | 25-60 per 1 l DOT 4 (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/15cd1a-castrol-plyn-hamulcowy-2344842-4642049) 51.10 |
| Zestaw rozrządu z pompą wody / Timing belt kit with water pump | 150,000 km / 72 mo | OEM 210,000 km | recommended | Usually none before failure; Ticking from the front of the engine | replace_only, 5 | critical | 350-900 per kit with water pump (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/zestaw-rozrzadu-pompa-wodna-ktbwp2964-dayco-157897-2910857) 358.63 |
| Płyn chłodniczy / Coolant | 48 mo | OEM 60 mo | recommended | Level drops or fluid colour fades or turns brown; Overheating | replace_only, 2 | important | 30-90 per 5 l (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/plyn-chlodniczy-172006-febi-bilstein-1148764-2259017) 73.38 |
| Akumulator 12 V / 12 V battery | 60 mo | - | industry | Slow cranking; Dashboard warnings or electronics glitches after voltage drops | replace_only, 2 | important | 380-620 per 60 Ah (other-shop) | none |
| Pióra wycieraczek / Wiper blades | 12 mo | - | industry | Streaks or smears on the glass; Squeaking or chattering | diy_friendly, 1 | important | 40-140 per set of 2 (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/pioro-wycieraczki-bezprzegubowe-119297-swf-94258-1574280) 131.73 |
| Zestaw sprzęgła / Clutch kit (with flywheel) | 150,000 km | typ. 100-200k km | industry | Slipping in higher gears under load; High bite point or judder when pulling away | repairable, 5 | important | 1000-2200 per kit with flywheel (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/zestaw-sprzegla-kolo-zamachowe-sruby-wysprzeglik-600-0017-00-luk-58687-2665125) 1288.69 |
| Opony / Tyres | 45,000 km / 72 mo | typ. 35-60k km | industry | Tread depth below 3 mm (legal minimum 1.6 mm); Cracks in the sidewall or tyre older than 6 years | repairable, 4 | critical | 260-520 per piece (other-shop) | none |

### Toyota Corolla E210 1.8 Hybrid

| Category (PL / EN) | Lifespan used | OEM / range | Basis | Wear signs | Repair, DIY 1-5 | Criticality | Part price PLN | Example listing |
|---|---|---|---|---|---|---|---|---|
| Olej silnikowy i filtr oleju / Engine oil and oil filter | 15,000 km / 12 mo | OEM 30,000 km | recommended | Service reminder on the dashboard; Dark, gritty oil on the dipstick | diy_friendly, 2 | important | 300-480 per 4.2 l 0W-16/0W-20 + filter (estimate) | none |
| Filtr powietrza / Air filter | 30,000 km / 24 mo | OEM 60,000 km | recommended | Sluggish acceleration; Fuel consumption creeps up | diy_friendly, 1 | important | 40-110 per piece (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/filtr-powietrza-c-35-154-mann-filter-51879-564426) 52.64 |
| Filtr kabinowy / Cabin (pollen) filter | 15,000 km / 12 mo | OEM 30,000 km | recommended | Musty smell from the vents; Weak airflow | diy_friendly, 1 | comfort | 30-120 per piece (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/filtr-kabinowy-k-1210a-filtron-429259-2309223) 34.64 |
| Świece zapłonowe / Spark plugs | 60,000 km / 60 mo | OEM 60,000 km | oem | Rough idle; Misfires under load or engine warning light | replace_only, 2 | important | 90-260 per set of 4 (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/swieca-zaplonowa-irydowa-7100007-kamoka-1137810-2327456) 32.37 |
| Klocki hamulcowe przód / Front brake pads | 80,000 km | typ. 60-120k km | industry | Squealing or grinding when braking; Brake wear warning light | replace_only, 3 | critical | 90-320 per axle set (estimate) | none |
| Tarcze hamulcowe przód / Front brake discs | 120,000 km | typ. 80-150k km | industry | Steering wheel or pedal vibration when braking; Visible grooves or a raised lip on the edge | replace_only, 3 | critical | 180-600 per pair (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/tarcza-hamulcowa-przod-wentylowana-df4183-trw-344102-3039318) 127.18 |
| Klocki hamulcowe tył / Rear brake pads | 100,000 km | typ. 70-150k km | industry | Scraping noise from the rear; Brake wear warning light | replace_only, 3 | critical | 70-200 per axle set (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/klocki-hamulcowe-tyl-p-85-020-brembo-923974-515152) 72.94 |
| Płyn hamulcowy / Brake fluid | 24 mo | OEM 36 mo | recommended | No obvious sign early on; moisture content found with a tester; Spongy pedal late in the process | replace_only, 4 | critical | 25-60 per 1 l DOT 4 (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/15cd1a-castrol-plyn-hamulcowy-2344842-4642049) 51.10 |
| Płyn chłodniczy / Coolant | 120,000 km / 96 mo | OEM 240,000 km | recommended | Level drops or fluid colour fades or turns brown; Overheating | replace_only, 2 | important | 60-160 per 5 l (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/plyn-chlodniczy-172006-febi-bilstein-1148764-2259017) 73.38 |
| Olej przekładni hybrydowej (e-CVT) / Hybrid transaxle (e-CVT) fluid | 60,000 km | OEM 120,000 km | recommended | Whining or noise from the transaxle; Shudder when accelerating | replace_only, 3 | important | 200-400 per 3.6 l Toyota ATF WS (estimate) | none |
| Akumulator 12 V / 12 V battery | 90,000 km / 60 mo | typ. 60-120k km | industry | Slow cranking; Dashboard warnings or electronics glitches after voltage drops | replace_only, 3 | important | 350-700 per piece (estimate) | none |
| Pióra wycieraczek / Wiper blades | 12 mo | - | industry | Streaks or smears on the glass; Squeaking or chattering | diy_friendly, 1 | important | 40-140 per set of 2 (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/pioro-wycieraczki-bezprzegubowe-119297-swf-94258-1574280) 131.73 |
| Opony / Tyres | 40,000 km / 72 mo | typ. 30-55k km | industry | Tread depth below 3 mm (legal minimum 1.6 mm); Cracks in the sidewall or tyre older than 6 years | repairable, 4 | critical | 260-520 per piece (other-shop) | none |
| Amortyzatory przód / Front shock absorbers | 100,000 km | typ. 80-150k km | industry | Oil leak on the damper body; Car dives or bounces after bumps | replace_only, 4 | important | 110-640 per piece (autofixer-listing) | [pl.autofixer.com](https://pl.autofixer.com/produkt/amortyzator-lewy-przod-gazowy-22-247070-bilstein-634975-3255429) 340.68 |

Autofixer coverage found while researching (useful for the CTA design): spark plugs (~2,970 offers), tarcze (~10,000), amortyzatory, zestawy sprzęgła, zestawy rozrządu, płyny chłodnicze, wycieraczki, filtry (oil/air/cabin/fuel) all have live listings. The starter-battery category (`akumulatory-rozruchowe-3`) showed only sensors and switches in the first page, and the tyre category (`opony-i-felgi-1`) showed wheel studs, nuts and a pressure sensor; the engine-oil subcategory was not reachable from the oils page. Assumption: the take-home CTA for oil, battery and tyres may need a different landing page or a "not in catalogue yet" state; worth checking directly on the site.

Parts deliberately **not** included, because they do not apply: Octavia diesel has no spark plugs (it has glow plugs, long-life, left out); Golf 1.4 TSI has no fuel filter service (in-tank) and no DPF; Corolla hybrid has no clutch, starter, alternator belt service, timing belt (it has a chain) or fuel filter service. The hybrid traction battery is also left out: no public replacement interval, and it is covered by the manufacturer warranty programme (assumption, not verified here).

## 4. Demo states: what each car demonstrates

All numbers below are **[DEMO]**: mileage, installation dates and installation odometer values are invented to produce the states. They are computed against 2026-12-13 with the `wear()` function from section 2: `ratio = max(usedKm / lifespan.km, ageMonths / lifespan.months)`; `ok` below 70%, `soon` from 70% to 100%, `overdue` from 100%. The table also shows whether km or age drives the number, which the UI can use ("due by age, not by distance").

**Skoda Octavia III (5E) 2.0 TDI** (218,400 km, reg. 2015-10-08) [DEMO values]

| Part | Criticality | Used km | Age, months | Wear (km) | Wear (time) | Wear | State | Driven by |
|---|---|---|---|---|---|---|---|---|
| cabin-filter | comfort | 26,600 | 14.6 | 177% | 122% | 177% | overdue | km |
| brake-pads-front | critical | 56,400 | 45.9 | 141% | 0% | 141% | overdue | km |
| brake-discs-front | critical | 80,400 | 65.7 | 89% | 0% | 89% | soon | km |
| fuel-filter | important | 50,400 | 30.9 | 84% | 64% | 84% | soon | km |
| tyres | critical | 30,400 | 20.0 | 68% | 28% | 68% | ok | km |
| engine-oil-service | important | 8,200 | 7.8 | 55% | 65% | 65% | ok | time |
| timing-belt-kit | critical | 28,400 | 38.3 | 19% | 64% | 64% | ok | time |
| coolant | important | 28,400 | 38.3 | 24% | 64% | 64% | ok | time |
| brake-fluid | critical | 17,900 | 14.8 | 0% | 62% | 62% | ok | time |
| wipers | important | 4,400 | 6.4 | 0% | 53% | 53% | ok | time |
| brake-pads-rear | critical | 33,400 | 33.1 | 42% | 0% | 42% | ok | km |
| air-filter | important | 11,900 | 9.1 | 40% | 38% | 40% | ok | km |
| shock-front | important | 40,400 | 42.7 | 40% | 0% | 40% | ok | km |
| clutch-kit | important | 48,400 | 51.9 | 24% | 0% | 24% | ok | km |

**Volkswagen Golf VII (5G) 1.4 TSI** (142,300 km, reg. 2016-03-14) [DEMO values]

| Part | Criticality | Used km | Age, months | Wear (km) | Wear (time) | Wear | State | Driven by |
|---|---|---|---|---|---|---|---|---|
| timing-belt-kit | critical | 47,300 | 65.9 | 32% | 92% | 92% | soon | time |
| brake-fluid | critical | 24,800 | 20.8 | 0% | 87% | 87% | soon | time |
| spark-plugs | important | 34,300 | 44.8 | 76% | 75% | 76% | soon | km |
| air-filter | important | 11,800 | 12.8 | 39% | 53% | 53% | ok | time |
| cabin-filter | comfort | 4,300 | 6.4 | 28% | 53% | 53% | ok | time |
| battery-12v | important | 22,300 | 31.4 | 0% | 52% | 52% | ok | time |
| engine-oil-service | important | 6,400 | 5.3 | 43% | 44% | 44% | ok | time |
| brake-pads-front | critical | 16,800 | 26.2 | 42% | 0% | 42% | ok | km |
| coolant | important | 20,300 | 18.1 | 0% | 38% | 38% | ok | time |
| tyres | critical | 16,300 | 19.0 | 36% | 26% | 36% | ok | km |
| wipers | important | 2,800 | 4.1 | 0% | 34% | 34% | ok | time |
| clutch-kit | important | 32,300 | 50.5 | 22% | 0% | 22% | ok | km |
| brake-discs-front | critical | 16,800 | 26.2 | 19% | 0% | 19% | ok | km |

**Toyota Corolla E210 1.8 Hybrid** (52,300 km, reg. 2022-03-10) [DEMO values]

| Part | Criticality | Used km | Age, months | Wear (km) | Wear (time) | Wear | State | Driven by |
|---|---|---|---|---|---|---|---|---|
| battery-12v | important | 52,300 | 57.1 | 57% | 95% | 95% | soon | time |
| brake-pads-front | critical | 52,300 | 57.1 | 65% | 0% | 65% | ok | km |
| air-filter | important | 13,300 | 15.2 | 44% | 64% | 64% | ok | time |
| coolant | important | 52,300 | 57.1 | 44% | 60% | 60% | ok | time |
| wipers | important | 1,800 | 6.8 | 0% | 56% | 56% | ok | time |
| tyres | critical | 21,800 | 32.2 | 55% | 45% | 55% | ok | km |
| brake-pads-rear | critical | 52,300 | 57.1 | 52% | 0% | 52% | ok | km |
| shock-front | important | 52,300 | 57.1 | 52% | 0% | 52% | ok | km |
| engine-oil-service | important | 6,300 | 5.8 | 42% | 49% | 49% | ok | time |
| cabin-filter | comfort | 6,300 | 5.8 | 42% | 49% | 49% | ok | time |
| brake-fluid | critical | 3,300 | 10.9 | 0% | 45% | 45% | ok | time |
| brake-discs-front | critical | 52,300 | 57.1 | 44% | 0% | 44% | ok | km |
| spark-plugs | important | 13,300 | 15.2 | 22% | 25% | 25% | ok | time |
| ecvt-fluid | important | 14,300 | 19.7 | 24% | 0% | 24% | ok | km |

Summary of states and the resulting call to action (sort: state, then criticality, then ratio):

| Car | State shown | Most urgent part (CTA) | Why it is a good demo |
|---|---|---|---|
| Skoda Octavia III 2.0 TDI, 218,400 km | **Overdue safety-critical**; plus overdue comfort part, two soon | Front brake pads, 141%, critical | Overdue comfort part (cabin filter, 177%) has a higher ratio than the pads, so the demo proves that criticality, not just ratio, drives the ordering |
| VW Golf VII 1.4 TSI, 142,300 km | **A couple due soon**, none overdue | Timing belt kit, 92%, critical, driven by age (65.9 of 72 months) while only 32% of the km is used | Shows the time-or-distance rule and that a low-mileage part can still be the urgent one |
| Toyota Corolla E210 Hybrid, 52,300 km | **Mostly healthy**, one soon | 12 V battery, 95%, important, driven by age | Healthy car still has a sensible CTA; also shows a hybrid part list without clutch/belt/starter |

## 5. Demo data (JSON)

Three files in production-shaped form: `cars.json`, `part-specs.json` (catalogue, one fitment block per car), `installed-parts.json`. Every value in `cars.json` that touches mileage/dates and everything in `installed-parts.json` is **[DEMO]**. `wearSigns`, lifespans, repairability, criticality and prices are research data with the confidence caveats in sections 1 and 3.

### cars.json
```json
[
  {
    "id": "oct3-20tdi",
    "make": "Skoda",
    "model": "Octavia",
    "generation": "III (5E)",
    "generationYears": [
      2012,
      2020
    ],
    "bodyType": "liftback",
    "firstRegistration": "2015-10-08",
    "engine": {
      "code": "CRLB",
      "label": "2.0 TDI",
      "displacementCc": 1968,
      "powerKw": 110,
      "powerPs": 150
    },
    "fuel": "diesel",
    "gearbox": "6-speed manual",
    "drivetrain": "ice",
    "mileageKm": 218400,
    "mileageAsOf": "2026-12-13"
  },
  {
    "id": "golf7-14tsi",
    "make": "Volkswagen",
    "model": "Golf",
    "generation": "VII (5G)",
    "generationYears": [
      2012,
      2020
    ],
    "bodyType": "hatchback",
    "firstRegistration": "2016-03-14",
    "engine": {
      "code": "CZCA",
      "label": "1.4 TSI",
      "displacementCc": 1395,
      "powerKw": 92,
      "powerPs": 125
    },
    "fuel": "petrol",
    "gearbox": "6-speed manual",
    "drivetrain": "ice",
    "mileageKm": 142300,
    "mileageAsOf": "2026-12-13"
  },
  {
    "id": "corolla-e210-18h",
    "make": "Toyota",
    "model": "Corolla",
    "generation": "E210",
    "generationYears": [
      2018,
      null
    ],
    "bodyType": "hatchback",
    "firstRegistration": "2022-03-10",
    "engine": {
      "code": "2ZR-FXE",
      "label": "1.8 Hybrid",
      "displacementCc": 1798,
      "powerKw": 90,
      "powerPs": 122
    },
    "fuel": "hybrid",
    "gearbox": "e-CVT (planetary, no clutch)",
    "drivetrain": "hybrid",
    "mileageKm": 52300,
    "mileageAsOf": "2026-12-13"
  }
]
```

### part-specs.json

Flat array in the app; grouped by car here with `//` markers for reading only (strip them, JSON has no comments).
```jsonc
// oct3-20tdi
[
  {"id": "oct3-tdi-engine-oil-service", "carId": "oct3-20tdi", "partKey": "engine-oil-service", "categoryPl": "Olej silnikowy i filtr oleju", "categoryEn": "Engine oil and oil filter", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/filtry-1", "lifespan": {"km": 15000, "months": 12, "basis": "recommended", "oemKm": 30000, "oemMonths": 12, "note": "Skoda LongLife flexible service lets it go to 30,000 km; shops advise 10-15k for the 2.0 TDI"}, "wearSigns": ["Service reminder on the dashboard", "Dark, gritty oil on the dipstick", "Engine gets louder or rougher", "Oil pressure or level warning light"], "repairability": "diy_friendly", "diyDifficulty": 2, "criticality": "important", "priceRangePln": [270, 390], "priceUnit": "4.6 l 5W-30 VW 507.00 + filter", "priceBasis": "other-shop", "exampleListing": {"shop": "nonpaints.com", "title": "Castrol Edge 5W-30 LL 5 l (VW 504.00/507.00)", "url": "https://www.nonpaints.com/pl/castrol-edge-5w30-ll-olej-silniowy-5-litrow", "pricePln": 293.08, "fitmentVerified": false}},
  {"id": "oct3-tdi-air-filter", "carId": "oct3-20tdi", "partKey": "air-filter", "categoryPl": "Filtr powietrza", "categoryEn": "Air filter", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/filtry-1", "lifespan": {"km": 30000, "months": 24, "basis": "recommended", "oemKm": 60000}, "wearSigns": ["Sluggish acceleration", "Fuel consumption creeps up", "Filter element is grey or clogged when held to the light"], "repairability": "diy_friendly", "diyDifficulty": 1, "criticality": "important", "priceRangePln": [40, 110], "priceUnit": "piece", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "FILTR POWIETRZA C 35 154 MANN-FILTER", "url": "https://pl.autofixer.com/produkt/filtr-powietrza-c-35-154-mann-filter-51879-564426", "pricePln": 52.64, "fitmentVerified": false}},
  {"id": "oct3-tdi-cabin-filter", "carId": "oct3-20tdi", "partKey": "cabin-filter", "categoryPl": "Filtr kabinowy", "categoryEn": "Cabin (pollen) filter", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/filtry-1", "lifespan": {"km": 15000, "months": 12, "basis": "recommended", "oemKm": 30000}, "wearSigns": ["Musty smell from the vents", "Weak airflow", "Windows fog up faster"], "repairability": "diy_friendly", "diyDifficulty": 1, "criticality": "comfort", "priceRangePln": [30, 120], "priceUnit": "piece", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "FILTR KABINOWY K 1210A FILTRON", "url": "https://pl.autofixer.com/produkt/filtr-kabinowy-k-1210a-filtron-429259-2309223", "pricePln": 34.64, "fitmentVerified": false}},
  {"id": "oct3-tdi-fuel-filter", "carId": "oct3-20tdi", "partKey": "fuel-filter", "categoryPl": "Filtr paliwa", "categoryEn": "Fuel filter", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/filtry-paliwa-2", "lifespan": {"km": 60000, "months": 48, "basis": "oem", "oemKm": 60000}, "wearSigns": ["Hard starting", "Power loss under load", "Jerking at constant speed"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "important", "priceRangePln": [65, 290], "priceUnit": "piece", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "FILTR PALIWA PE 816/9 FILTRON", "url": "https://pl.autofixer.com/produkt/filtr-paliwa-pe-8169-filtron-716111-2317031", "pricePln": 67.71, "fitmentVerified": false}},
  {"id": "oct3-tdi-brake-pads-front", "carId": "oct3-20tdi", "partKey": "brake-pads-front", "categoryPl": "Klocki hamulcowe przód", "categoryEn": "Front brake pads", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/hamulce-1", "lifespan": {"km": 40000, "months": null, "basis": "industry", "oemKm": 60000, "kmRange": [30000, 60000], "note": "Heavy cars and city driving land near the low end"}, "wearSigns": ["Squealing or grinding when braking", "Brake wear warning light", "Longer stopping distance", "Pad thickness under 3 mm on inspection"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "critical", "priceRangePln": [90, 330], "priceUnit": "axle set", "priceBasis": "estimate", "exampleListing": null},
  {"id": "oct3-tdi-brake-discs-front", "carId": "oct3-20tdi", "partKey": "brake-discs-front", "categoryPl": "Tarcze hamulcowe przód", "categoryEn": "Front brake discs", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/tarcze-hamulcowe-3", "lifespan": {"km": 90000, "months": null, "basis": "industry", "oemKm": 120000, "kmRange": [60000, 120000]}, "wearSigns": ["Steering wheel or pedal vibration when braking", "Visible grooves or a raised lip on the edge", "Rust-coloured or blue-tinted surface"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "critical", "priceRangePln": [180, 600], "priceUnit": "pair", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "TARCZA HAMULCOWA PRZOD WENTYLOWANA DF4183 TRW", "url": "https://pl.autofixer.com/produkt/tarcza-hamulcowa-przod-wentylowana-df4183-trw-344102-3039318", "pricePln": 127.18, "fitmentVerified": false}},
  {"id": "oct3-tdi-brake-pads-rear", "carId": "oct3-20tdi", "partKey": "brake-pads-rear", "categoryPl": "Klocki hamulcowe tył", "categoryEn": "Rear brake pads", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/hamulce-1", "lifespan": {"km": 80000, "months": null, "basis": "industry", "kmRange": [50000, 120000]}, "wearSigns": ["Scraping noise from the rear", "Brake wear warning light", "Pulling to one side when braking"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "critical", "priceRangePln": [70, 200], "priceUnit": "axle set", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "KLOCKI HAMULCOWE TYL P 85 020 BREMBO", "url": "https://pl.autofixer.com/produkt/klocki-hamulcowe-tyl-p-85-020-brembo-923974-515152", "pricePln": 72.94, "fitmentVerified": false}},
  {"id": "oct3-tdi-brake-fluid", "carId": "oct3-20tdi", "partKey": "brake-fluid", "categoryPl": "Płyn hamulcowy", "categoryEn": "Brake fluid", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/plyny-hamulcowe-2", "lifespan": {"km": null, "months": 24, "basis": "recommended", "oemMonths": 36, "note": "Absorbs moisture with age regardless of mileage; autokarma lists 60,000 km for this model, 3 years is the VW rule of thumb (assumption)"}, "wearSigns": ["No obvious sign early on; moisture content found with a tester", "Spongy pedal late in the process", "Dark fluid in the reservoir"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "critical", "priceRangePln": [25, 60], "priceUnit": "1 l DOT 4", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "15CD1A CASTROL Plyn hamulcowy DOT 4 1 l", "url": "https://pl.autofixer.com/produkt/15cd1a-castrol-plyn-hamulcowy-2344842-4642049", "pricePln": 51.1, "fitmentVerified": false}},
  {"id": "oct3-tdi-timing-belt-kit", "carId": "oct3-20tdi", "partKey": "timing-belt-kit", "categoryPl": "Zestaw rozrządu z pompą wody", "categoryEn": "Timing belt kit with water pump", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/zestawy-rozrzadow-2", "lifespan": {"km": 150000, "months": 60, "basis": "recommended", "oemKm": 210000, "note": "Sources disagree: 210,000 km (OEM) vs 150,000 km / 5 years because tensioners fail early"}, "wearSigns": ["Usually none before failure", "Ticking from the front of the engine", "Coolant leak from the pump", "Failure destroys the engine"], "repairability": "replace_only", "diyDifficulty": 5, "criticality": "critical", "priceRangePln": [400, 1300], "priceUnit": "kit with water pump", "priceBasis": "estimate", "exampleListing": {"shop": "pl.autofixer.com", "title": "ZESTAW ROZRZADU + POMPA WODNA 530 0550 32 INA", "url": "https://pl.autofixer.com/produkt/zestaw-rozrzadu-pompa-wodna-530-0550-32-ina-397033-269290", "pricePln": 510.94, "fitmentVerified": false}},
  {"id": "oct3-tdi-coolant", "carId": "oct3-20tdi", "partKey": "coolant", "categoryPl": "Płyn chłodniczy", "categoryEn": "Coolant", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/plyny-chlodnicze-2", "lifespan": {"km": 120000, "months": 60, "basis": "recommended", "oemKm": 240000, "note": "Must match VW TL 774 (G12/G13); example listing is not spec-verified"}, "wearSigns": ["Level drops or fluid colour fades or turns brown", "Overheating", "Weak cabin heater"], "repairability": "replace_only", "diyDifficulty": 2, "criticality": "important", "priceRangePln": [30, 90], "priceUnit": "5 l", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "PLYN CHLODNICZY 172006 FEBI BILSTEIN 5 l", "url": "https://pl.autofixer.com/produkt/plyn-chlodniczy-172006-febi-bilstein-1148764-2259017", "pricePln": 73.38, "fitmentVerified": false}},
  {"id": "oct3-tdi-clutch-kit", "carId": "oct3-20tdi", "partKey": "clutch-kit", "categoryPl": "Zestaw sprzęgła", "categoryEn": "Clutch kit (with flywheel)", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/zestawy-sprzegla-2", "lifespan": {"km": 200000, "months": null, "basis": "industry", "kmRange": [150000, 260000], "note": "Dual-mass flywheel wear is a known weak point at 150-260k km"}, "wearSigns": ["Slipping in higher gears under load", "High bite point or judder when pulling away", "Rattle or noise with the pedal released", "Hard to select gears"], "repairability": "repairable", "diyDifficulty": 5, "criticality": "important", "priceRangePln": [1300, 2800], "priceUnit": "kit with dual-mass flywheel", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "ZESTAW SPRZEGLA KOLO ZAMACHOWE SRUBY WYSPRZEGLIK 600 0197 00 LUK", "url": "https://pl.autofixer.com/produkt/zestaw-sprzegla-kolo-zamachowe-sruby-wysprzeglik-600-0197-00-luk-58780-2665727", "pricePln": 1599.75, "fitmentVerified": false}},
  {"id": "oct3-tdi-shock-front", "carId": "oct3-20tdi", "partKey": "shock-front", "categoryPl": "Amortyzatory przód", "categoryEn": "Front shock absorbers", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/amortyzatory-3", "lifespan": {"km": 100000, "months": null, "basis": "industry", "kmRange": [80000, 150000]}, "wearSigns": ["Oil leak on the damper body", "Car dives or bounces after bumps", "Knocking over potholes", "Uneven tyre wear"], "repairability": "replace_only", "diyDifficulty": 4, "criticality": "important", "priceRangePln": [110, 640], "priceUnit": "piece", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "AMORTYZATOR LEWY PRZOD GAZOWY 22-247070 BILSTEIN", "url": "https://pl.autofixer.com/produkt/amortyzator-lewy-przod-gazowy-22-247070-bilstein-634975-3255429", "pricePln": 340.68, "fitmentVerified": false}},
  {"id": "oct3-tdi-wipers", "carId": "oct3-20tdi", "partKey": "wipers", "categoryPl": "Pióra wycieraczek", "categoryEn": "Wiper blades", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/wycieraczki-szyb-2", "lifespan": {"km": null, "months": 12, "basis": "industry"}, "wearSigns": ["Streaks or smears on the glass", "Squeaking or chattering", "Blade rubber is split or hard"], "repairability": "diy_friendly", "diyDifficulty": 1, "criticality": "important", "priceRangePln": [40, 140], "priceUnit": "set of 2", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "PIORO WYCIERACZKI BEZPRZEGUBOWE 119297 SWF (komplet 2 szt.)", "url": "https://pl.autofixer.com/produkt/pioro-wycieraczki-bezprzegubowe-119297-swf-94258-1574280", "pricePln": 131.73, "fitmentVerified": false}},
  {"id": "oct3-tdi-tyres", "carId": "oct3-20tdi", "partKey": "tyres", "categoryPl": "Opony", "categoryEn": "Tyres", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/opony-i-felgi-1", "lifespan": {"km": 45000, "months": 72, "basis": "industry", "kmRange": [35000, 60000], "note": "Tread and age (6 years) both limit life"}, "wearSigns": ["Tread depth below 3 mm (legal minimum 1.6 mm)", "Cracks in the sidewall or tyre older than 6 years", "Longer braking on wet roads", "Vibration or uneven wear"], "repairability": "repairable", "diyDifficulty": 4, "criticality": "critical", "priceRangePln": [260, 520], "priceUnit": "piece", "priceBasis": "other-shop", "exampleListing": null, "priceNote": "Premium 205/55 R16 about 370-435 PLN per tyre on e-katalog.pl snippet; Autofixer tyre category showed no tyres on 2026-12-13"}
]
// golf7-14tsi
[
  {"id": "golf7-tsi-engine-oil-service", "carId": "golf7-14tsi", "partKey": "engine-oil-service", "categoryPl": "Olej silnikowy i filtr oleju", "categoryEn": "Engine oil and oil filter", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/filtry-1", "lifespan": {"km": 15000, "months": 12, "basis": "recommended", "oemKm": 30000, "oemMonths": 24, "note": "VW flexible service up to 30,000 km; recommended 10-15k for a turbo petrol"}, "wearSigns": ["Service reminder on the dashboard", "Dark, gritty oil on the dipstick", "Engine gets louder or rougher", "Oil pressure or level warning light"], "repairability": "diy_friendly", "diyDifficulty": 2, "criticality": "important", "priceRangePln": [260, 370], "priceUnit": "4.0 l 5W-30 VW 504.00 + filter", "priceBasis": "other-shop", "exampleListing": {"shop": "nonpaints.com", "title": "Castrol Edge 5W-30 LL 5 l (VW 504.00/507.00)", "url": "https://www.nonpaints.com/pl/castrol-edge-5w30-ll-olej-silniowy-5-litrow", "pricePln": 293.08, "fitmentVerified": false}},
  {"id": "golf7-tsi-air-filter", "carId": "golf7-14tsi", "partKey": "air-filter", "categoryPl": "Filtr powietrza", "categoryEn": "Air filter", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/filtry-1", "lifespan": {"km": 30000, "months": 24, "basis": "recommended", "oemKm": 60000}, "wearSigns": ["Sluggish acceleration", "Fuel consumption creeps up", "Filter element is grey or clogged when held to the light"], "repairability": "diy_friendly", "diyDifficulty": 1, "criticality": "important", "priceRangePln": [40, 110], "priceUnit": "piece", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "FILTR POWIETRZA C 35 154 MANN-FILTER", "url": "https://pl.autofixer.com/produkt/filtr-powietrza-c-35-154-mann-filter-51879-564426", "pricePln": 52.64, "fitmentVerified": false}},
  {"id": "golf7-tsi-cabin-filter", "carId": "golf7-14tsi", "partKey": "cabin-filter", "categoryPl": "Filtr kabinowy", "categoryEn": "Cabin (pollen) filter", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/filtry-1", "lifespan": {"km": 15000, "months": 12, "basis": "recommended", "oemKm": 30000}, "wearSigns": ["Musty smell from the vents", "Weak airflow", "Windows fog up faster"], "repairability": "diy_friendly", "diyDifficulty": 1, "criticality": "comfort", "priceRangePln": [30, 120], "priceUnit": "piece", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "FILTR KABINOWY K 1210A FILTRON", "url": "https://pl.autofixer.com/produkt/filtr-kabinowy-k-1210a-filtron-429259-2309223", "pricePln": 34.64, "fitmentVerified": false}},
  {"id": "golf7-tsi-spark-plugs", "carId": "golf7-14tsi", "partKey": "spark-plugs", "categoryPl": "Świece zapłonowe", "categoryEn": "Spark plugs", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/swiece-zaplonowe-3", "lifespan": {"km": 45000, "months": 60, "basis": "recommended", "oemKm": 60000}, "wearSigns": ["Rough idle", "Misfires under load or engine warning light", "Hard cold start", "Higher fuel consumption"], "repairability": "replace_only", "diyDifficulty": 2, "criticality": "important", "priceRangePln": [35, 210], "priceUnit": "set of 4", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "SWIECA ZAPLONOWA 0 242 135 554 BOSCH", "url": "https://pl.autofixer.com/produkt/swieca-zaplonowa-0-242-135-554-bosch-690477-128467", "pricePln": 51.64, "fitmentVerified": false}, "priceNote": "Autofixer lists single plugs from 8.62 to 51.64 PLN"},
  {"id": "golf7-tsi-brake-pads-front", "carId": "golf7-14tsi", "partKey": "brake-pads-front", "categoryPl": "Klocki hamulcowe przód", "categoryEn": "Front brake pads", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/hamulce-1", "lifespan": {"km": 40000, "months": null, "basis": "industry", "kmRange": [30000, 60000]}, "wearSigns": ["Squealing or grinding when braking", "Brake wear warning light", "Longer stopping distance", "Pad thickness under 3 mm on inspection"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "critical", "priceRangePln": [90, 300], "priceUnit": "axle set", "priceBasis": "estimate", "exampleListing": null},
  {"id": "golf7-tsi-brake-discs-front", "carId": "golf7-14tsi", "partKey": "brake-discs-front", "categoryPl": "Tarcze hamulcowe przód", "categoryEn": "Front brake discs", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/tarcze-hamulcowe-3", "lifespan": {"km": 90000, "months": null, "basis": "industry", "kmRange": [60000, 120000]}, "wearSigns": ["Steering wheel or pedal vibration when braking", "Visible grooves or a raised lip on the edge", "Rust-coloured or blue-tinted surface"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "critical", "priceRangePln": [180, 600], "priceUnit": "pair", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "TARCZA HAMULCOWA PRZOD WENTYLOWANA DF4183 TRW", "url": "https://pl.autofixer.com/produkt/tarcza-hamulcowa-przod-wentylowana-df4183-trw-344102-3039318", "pricePln": 127.18, "fitmentVerified": false}},
  {"id": "golf7-tsi-brake-fluid", "carId": "golf7-14tsi", "partKey": "brake-fluid", "categoryPl": "Płyn hamulcowy", "categoryEn": "Brake fluid", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/plyny-hamulcowe-2", "lifespan": {"km": null, "months": 24, "basis": "recommended", "oemMonths": 36}, "wearSigns": ["No obvious sign early on; moisture content found with a tester", "Spongy pedal late in the process", "Dark fluid in the reservoir"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "critical", "priceRangePln": [25, 60], "priceUnit": "1 l DOT 4", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "15CD1A CASTROL Plyn hamulcowy DOT 4 1 l", "url": "https://pl.autofixer.com/produkt/15cd1a-castrol-plyn-hamulcowy-2344842-4642049", "pricePln": 51.1, "fitmentVerified": false}},
  {"id": "golf7-tsi-timing-belt-kit", "carId": "golf7-14tsi", "partKey": "timing-belt-kit", "categoryPl": "Zestaw rozrządu z pompą wody", "categoryEn": "Timing belt kit with water pump", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/zestawy-rozrzadow-2", "lifespan": {"km": 150000, "months": 72, "basis": "recommended", "oemKm": 210000, "note": "Belt, not chain, on the 1.4 TSI EA211; one garage site says 120,000 km / 6 years"}, "wearSigns": ["Usually none before failure", "Ticking from the front of the engine", "Coolant leak from the pump", "Failure destroys the engine"], "repairability": "replace_only", "diyDifficulty": 5, "criticality": "critical", "priceRangePln": [350, 900], "priceUnit": "kit with water pump", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "ZESTAW ROZRZADU + POMPA WODNA KTBWP2964 DAYCO", "url": "https://pl.autofixer.com/produkt/zestaw-rozrzadu-pompa-wodna-ktbwp2964-dayco-157897-2910857", "pricePln": 358.63, "fitmentVerified": false}},
  {"id": "golf7-tsi-coolant", "carId": "golf7-14tsi", "partKey": "coolant", "categoryPl": "Płyn chłodniczy", "categoryEn": "Coolant", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/plyny-chlodnicze-2", "lifespan": {"km": null, "months": 48, "basis": "recommended", "oemMonths": 60, "note": "Must match VW TL 774; example listing is not spec-verified"}, "wearSigns": ["Level drops or fluid colour fades or turns brown", "Overheating", "Weak cabin heater"], "repairability": "replace_only", "diyDifficulty": 2, "criticality": "important", "priceRangePln": [30, 90], "priceUnit": "5 l", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "PLYN CHLODNICZY 172006 FEBI BILSTEIN 5 l", "url": "https://pl.autofixer.com/produkt/plyn-chlodniczy-172006-febi-bilstein-1148764-2259017", "pricePln": 73.38, "fitmentVerified": false}},
  {"id": "golf7-tsi-battery-12v", "carId": "golf7-14tsi", "partKey": "battery-12v", "categoryPl": "Akumulator 12 V", "categoryEn": "12 V battery", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/akumulatory-i-ogniwa-2", "lifespan": {"km": null, "months": 60, "basis": "industry", "note": "Typical life 4-6 years; a weak battery causes electronics faults on this model"}, "wearSigns": ["Slow cranking", "Dashboard warnings or electronics glitches after voltage drops", "Battery is 4 to 6 years old"], "repairability": "replace_only", "diyDifficulty": 2, "criticality": "important", "priceRangePln": [380, 620], "priceUnit": "60 Ah", "priceBasis": "other-shop", "exampleListing": null, "priceNote": "Varta Blue Dynamic 60 Ah about 446-494 PLN on kaufland.pl (search snippet); Autofixer category listed no starter batteries on 2026-12-13"},
  {"id": "golf7-tsi-wipers", "carId": "golf7-14tsi", "partKey": "wipers", "categoryPl": "Pióra wycieraczek", "categoryEn": "Wiper blades", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/wycieraczki-szyb-2", "lifespan": {"km": null, "months": 12, "basis": "industry"}, "wearSigns": ["Streaks or smears on the glass", "Squeaking or chattering", "Blade rubber is split or hard"], "repairability": "diy_friendly", "diyDifficulty": 1, "criticality": "important", "priceRangePln": [40, 140], "priceUnit": "set of 2", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "PIORO WYCIERACZKI BEZPRZEGUBOWE 119297 SWF (komplet 2 szt.)", "url": "https://pl.autofixer.com/produkt/pioro-wycieraczki-bezprzegubowe-119297-swf-94258-1574280", "pricePln": 131.73, "fitmentVerified": false}},
  {"id": "golf7-tsi-clutch-kit", "carId": "golf7-14tsi", "partKey": "clutch-kit", "categoryPl": "Zestaw sprzęgła", "categoryEn": "Clutch kit (with flywheel)", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/zestawy-sprzegla-2", "lifespan": {"km": 150000, "months": null, "basis": "industry", "kmRange": [100000, 200000]}, "wearSigns": ["Slipping in higher gears under load", "High bite point or judder when pulling away", "Rattle or noise with the pedal released", "Hard to select gears"], "repairability": "repairable", "diyDifficulty": 5, "criticality": "important", "priceRangePln": [1000, 2200], "priceUnit": "kit with flywheel", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "ZESTAW SPRZEGLA KOLO ZAMACHOWE SRUBY WYSPRZEGLIK 600 0017 00 LUK", "url": "https://pl.autofixer.com/produkt/zestaw-sprzegla-kolo-zamachowe-sruby-wysprzeglik-600-0017-00-luk-58687-2665125", "pricePln": 1288.69, "fitmentVerified": false}},
  {"id": "golf7-tsi-tyres", "carId": "golf7-14tsi", "partKey": "tyres", "categoryPl": "Opony", "categoryEn": "Tyres", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/opony-i-felgi-1", "lifespan": {"km": 45000, "months": 72, "basis": "industry", "kmRange": [35000, 60000]}, "wearSigns": ["Tread depth below 3 mm (legal minimum 1.6 mm)", "Cracks in the sidewall or tyre older than 6 years", "Longer braking on wet roads", "Vibration or uneven wear"], "repairability": "repairable", "diyDifficulty": 4, "criticality": "critical", "priceRangePln": [260, 520], "priceUnit": "piece", "priceBasis": "other-shop", "exampleListing": null, "priceNote": "Premium 205/55 R16 about 370-435 PLN per tyre on e-katalog.pl snippet"}
]
// corolla-e210-18h
[
  {"id": "cor-e210-engine-oil-service", "carId": "corolla-e210-18h", "partKey": "engine-oil-service", "categoryPl": "Olej silnikowy i filtr oleju", "categoryEn": "Engine oil and oil filter", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/filtry-1", "lifespan": {"km": 15000, "months": 12, "basis": "recommended", "oemKm": 30000, "note": "autokarma lists 30,000 km (Toyota) / 15,000 km recommended; Toyota Europe usually says 15,000 km or 1 year for hybrids (unverified)"}, "wearSigns": ["Service reminder on the dashboard", "Dark, gritty oil on the dipstick", "Engine gets louder or rougher", "Oil pressure or level warning light"], "repairability": "diy_friendly", "diyDifficulty": 2, "criticality": "important", "priceRangePln": [300, 480], "priceUnit": "4.2 l 0W-16/0W-20 + filter", "priceBasis": "estimate", "exampleListing": null},
  {"id": "cor-e210-air-filter", "carId": "corolla-e210-18h", "partKey": "air-filter", "categoryPl": "Filtr powietrza", "categoryEn": "Air filter", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/filtry-1", "lifespan": {"km": 30000, "months": 24, "basis": "recommended", "oemKm": 60000}, "wearSigns": ["Sluggish acceleration", "Fuel consumption creeps up", "Filter element is grey or clogged when held to the light"], "repairability": "diy_friendly", "diyDifficulty": 1, "criticality": "important", "priceRangePln": [40, 110], "priceUnit": "piece", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "FILTR POWIETRZA C 35 154 MANN-FILTER", "url": "https://pl.autofixer.com/produkt/filtr-powietrza-c-35-154-mann-filter-51879-564426", "pricePln": 52.64, "fitmentVerified": false}},
  {"id": "cor-e210-cabin-filter", "carId": "corolla-e210-18h", "partKey": "cabin-filter", "categoryPl": "Filtr kabinowy", "categoryEn": "Cabin (pollen) filter", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/filtry-1", "lifespan": {"km": 15000, "months": 12, "basis": "recommended", "oemKm": 30000}, "wearSigns": ["Musty smell from the vents", "Weak airflow", "Windows fog up faster"], "repairability": "diy_friendly", "diyDifficulty": 1, "criticality": "comfort", "priceRangePln": [30, 120], "priceUnit": "piece", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "FILTR KABINOWY K 1210A FILTRON", "url": "https://pl.autofixer.com/produkt/filtr-kabinowy-k-1210a-filtron-429259-2309223", "pricePln": 34.64, "fitmentVerified": false}},
  {"id": "cor-e210-spark-plugs", "carId": "corolla-e210-18h", "partKey": "spark-plugs", "categoryPl": "Świece zapłonowe", "categoryEn": "Spark plugs", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/swiece-zaplonowe-3", "lifespan": {"km": 60000, "months": 60, "basis": "oem", "oemKm": 60000, "note": "Only sourced figure; iridium plugs often last longer (assumption)"}, "wearSigns": ["Rough idle", "Misfires under load or engine warning light", "Hard cold start", "Higher fuel consumption"], "repairability": "replace_only", "diyDifficulty": 2, "criticality": "important", "priceRangePln": [90, 260], "priceUnit": "set of 4", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "SWIECA ZAPLONOWA IRYDOWA 7100007 KAMOKA", "url": "https://pl.autofixer.com/produkt/swieca-zaplonowa-irydowa-7100007-kamoka-1137810-2327456", "pricePln": 32.37, "fitmentVerified": false}, "priceNote": "Iridium plugs from about 32 PLN each on Autofixer"},
  {"id": "cor-e210-brake-pads-front", "carId": "corolla-e210-18h", "partKey": "brake-pads-front", "categoryPl": "Klocki hamulcowe przód", "categoryEn": "Front brake pads", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/hamulce-1", "lifespan": {"km": 80000, "months": null, "basis": "industry", "kmRange": [60000, 120000], "note": "Regenerative braking takes load off the pads; the ICE cars wear them faster"}, "wearSigns": ["Squealing or grinding when braking", "Brake wear warning light", "Longer stopping distance", "Pad thickness under 3 mm on inspection"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "critical", "priceRangePln": [90, 320], "priceUnit": "axle set", "priceBasis": "estimate", "exampleListing": null},
  {"id": "cor-e210-brake-discs-front", "carId": "corolla-e210-18h", "partKey": "brake-discs-front", "categoryPl": "Tarcze hamulcowe przód", "categoryEn": "Front brake discs", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/tarcze-hamulcowe-3", "lifespan": {"km": 120000, "months": null, "basis": "industry", "kmRange": [80000, 150000]}, "wearSigns": ["Steering wheel or pedal vibration when braking", "Visible grooves or a raised lip on the edge", "Rust-coloured or blue-tinted surface"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "critical", "priceRangePln": [180, 600], "priceUnit": "pair", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "TARCZA HAMULCOWA PRZOD WENTYLOWANA DF4183 TRW", "url": "https://pl.autofixer.com/produkt/tarcza-hamulcowa-przod-wentylowana-df4183-trw-344102-3039318", "pricePln": 127.18, "fitmentVerified": false}},
  {"id": "cor-e210-brake-pads-rear", "carId": "corolla-e210-18h", "partKey": "brake-pads-rear", "categoryPl": "Klocki hamulcowe tył", "categoryEn": "Rear brake pads", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/hamulce-1", "lifespan": {"km": 100000, "months": null, "basis": "industry", "kmRange": [70000, 150000]}, "wearSigns": ["Scraping noise from the rear", "Brake wear warning light", "Pulling to one side when braking"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "critical", "priceRangePln": [70, 200], "priceUnit": "axle set", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "KLOCKI HAMULCOWE TYL P 85 020 BREMBO", "url": "https://pl.autofixer.com/produkt/klocki-hamulcowe-tyl-p-85-020-brembo-923974-515152", "pricePln": 72.94, "fitmentVerified": false}},
  {"id": "cor-e210-brake-fluid", "carId": "corolla-e210-18h", "partKey": "brake-fluid", "categoryPl": "Płyn hamulcowy", "categoryEn": "Brake fluid", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/plyny-hamulcowe-2", "lifespan": {"km": null, "months": 24, "basis": "recommended", "oemMonths": 36, "note": "Hybrid brake-by-wire system: bleeding needs a service mode"}, "wearSigns": ["No obvious sign early on; moisture content found with a tester", "Spongy pedal late in the process", "Dark fluid in the reservoir"], "repairability": "replace_only", "diyDifficulty": 4, "criticality": "critical", "priceRangePln": [25, 60], "priceUnit": "1 l DOT 4", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "15CD1A CASTROL Plyn hamulcowy DOT 4 1 l", "url": "https://pl.autofixer.com/produkt/15cd1a-castrol-plyn-hamulcowy-2344842-4642049", "pricePln": 51.1, "fitmentVerified": false}},
  {"id": "cor-e210-coolant", "carId": "corolla-e210-18h", "partKey": "coolant", "categoryPl": "Płyn chłodniczy", "categoryEn": "Coolant", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/plyny-chlodnicze-2", "lifespan": {"km": 120000, "months": 96, "basis": "recommended", "oemKm": 240000, "note": "Toyota long-life coolant; months figure is an assumption"}, "wearSigns": ["Level drops or fluid colour fades or turns brown", "Overheating", "Weak cabin heater"], "repairability": "replace_only", "diyDifficulty": 2, "criticality": "important", "priceRangePln": [60, 160], "priceUnit": "5 l", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "PLYN CHLODNICZY 172006 FEBI BILSTEIN 5 l", "url": "https://pl.autofixer.com/produkt/plyn-chlodniczy-172006-febi-bilstein-1148764-2259017", "pricePln": 73.38, "fitmentVerified": false}},
  {"id": "cor-e210-ecvt-fluid", "carId": "corolla-e210-18h", "partKey": "ecvt-fluid", "categoryPl": "Olej przekładni hybrydowej (e-CVT)", "categoryEn": "Hybrid transaxle (e-CVT) fluid", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/skrzynie-biegow-1", "lifespan": {"km": 60000, "months": null, "basis": "recommended", "oemKm": 120000, "note": "Toyota usually says inspect only; 60,000 km is workshop practice"}, "wearSigns": ["Whining or noise from the transaxle", "Shudder when accelerating", "Dirty fluid on inspection"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "important", "priceRangePln": [200, 400], "priceUnit": "3.6 l Toyota ATF WS", "priceBasis": "estimate", "exampleListing": null},
  {"id": "cor-e210-battery-12v", "carId": "corolla-e210-18h", "partKey": "battery-12v", "categoryPl": "Akumulator 12 V", "categoryEn": "12 V battery", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/akumulatory-i-ogniwa-2", "lifespan": {"km": 90000, "months": 60, "basis": "industry", "kmRange": [60000, 120000], "note": "Typical failure at 60-120k km per autokarma; hybrid 12 V battery sits in the boot"}, "wearSigns": ["Slow cranking", "Dashboard warnings or electronics glitches after voltage drops", "Battery is 4 to 6 years old"], "repairability": "replace_only", "diyDifficulty": 3, "criticality": "important", "priceRangePln": [350, 700], "priceUnit": "piece", "priceBasis": "estimate", "exampleListing": null},
  {"id": "cor-e210-wipers", "carId": "corolla-e210-18h", "partKey": "wipers", "categoryPl": "Pióra wycieraczek", "categoryEn": "Wiper blades", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/wycieraczki-szyb-2", "lifespan": {"km": null, "months": 12, "basis": "industry"}, "wearSigns": ["Streaks or smears on the glass", "Squeaking or chattering", "Blade rubber is split or hard"], "repairability": "diy_friendly", "diyDifficulty": 1, "criticality": "important", "priceRangePln": [40, 140], "priceUnit": "set of 2", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "PIORO WYCIERACZKI BEZPRZEGUBOWE 119297 SWF (komplet 2 szt.)", "url": "https://pl.autofixer.com/produkt/pioro-wycieraczki-bezprzegubowe-119297-swf-94258-1574280", "pricePln": 131.73, "fitmentVerified": false}},
  {"id": "cor-e210-tyres", "carId": "corolla-e210-18h", "partKey": "tyres", "categoryPl": "Opony", "categoryEn": "Tyres", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/opony-i-felgi-1", "lifespan": {"km": 40000, "months": 72, "basis": "industry", "kmRange": [30000, 55000]}, "wearSigns": ["Tread depth below 3 mm (legal minimum 1.6 mm)", "Cracks in the sidewall or tyre older than 6 years", "Longer braking on wet roads", "Vibration or uneven wear"], "repairability": "repairable", "diyDifficulty": 4, "criticality": "critical", "priceRangePln": [260, 520], "priceUnit": "piece", "priceBasis": "other-shop", "exampleListing": null, "priceNote": "Premium 205/55 R16 about 370-435 PLN per tyre on e-katalog.pl snippet"},
  {"id": "cor-e210-shock-front", "carId": "corolla-e210-18h", "partKey": "shock-front", "categoryPl": "Amortyzatory przód", "categoryEn": "Front shock absorbers", "autofixerCategoryUrl": "https://pl.autofixer.com/czesci-zapasowe/amortyzatory-3", "lifespan": {"km": 100000, "months": null, "basis": "industry", "kmRange": [80000, 150000]}, "wearSigns": ["Oil leak on the damper body", "Car dives or bounces after bumps", "Knocking over potholes", "Uneven tyre wear"], "repairability": "replace_only", "diyDifficulty": 4, "criticality": "important", "priceRangePln": [110, 640], "priceUnit": "piece", "priceBasis": "autofixer-listing", "exampleListing": {"shop": "pl.autofixer.com", "title": "AMORTYZATOR LEWY PRZOD GAZOWY 22-247070 BILSTEIN", "url": "https://pl.autofixer.com/produkt/amortyzator-lewy-przod-gazowy-22-247070-bilstein-634975-3255429", "pricePln": 340.68, "fitmentVerified": false}}
]
```

### installed-parts.json  [ALL DEMO]
```json
[
  {"id": "ip-oct3-tdi-engine-oil-service", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-engine-oil-service", "installedAt": "2026-04-20", "installedAtKm": 210200, "origin": "replaced"},
  {"id": "ip-oct3-tdi-air-filter", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-air-filter", "installedAt": "2026-03-11", "installedAtKm": 206500, "origin": "replaced"},
  {"id": "ip-oct3-tdi-cabin-filter", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-cabin-filter", "installedAt": "2025-09-25", "installedAtKm": 191800, "origin": "replaced"},
  {"id": "ip-oct3-tdi-fuel-filter", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-fuel-filter", "installedAt": "2024-05-16", "installedAtKm": 168000, "origin": "replaced"},
  {"id": "ip-oct3-tdi-brake-pads-front", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-brake-pads-front", "installedAt": "2023-02-14", "installedAtKm": 162000, "origin": "replaced"},
  {"id": "ip-oct3-tdi-brake-discs-front", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-brake-discs-front", "installedAt": "2021-06-22", "installedAtKm": 138000, "origin": "replaced"},
  {"id": "ip-oct3-tdi-brake-pads-rear", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-brake-pads-rear", "installedAt": "2024-03-09", "installedAtKm": 185000, "origin": "replaced"},
  {"id": "ip-oct3-tdi-brake-fluid", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-brake-fluid", "installedAt": "2025-09-19", "installedAtKm": 200500, "origin": "replaced"},
  {"id": "ip-oct3-tdi-timing-belt-kit", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-timing-belt-kit", "installedAt": "2023-10-05", "installedAtKm": 190000, "origin": "replaced"},
  {"id": "ip-oct3-tdi-coolant", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-coolant", "installedAt": "2023-10-05", "installedAtKm": 190000, "origin": "replaced"},
  {"id": "ip-oct3-tdi-clutch-kit", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-clutch-kit", "installedAt": "2022-08-17", "installedAtKm": 170000, "origin": "replaced"},
  {"id": "ip-oct3-tdi-shock-front", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-shock-front", "installedAt": "2023-05-23", "installedAtKm": 178000, "origin": "replaced"},
  {"id": "ip-oct3-tdi-wipers", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-wipers", "installedAt": "2026-06-02", "installedAtKm": 214000, "origin": "replaced"},
  {"id": "ip-oct3-tdi-tyres", "carId": "oct3-20tdi", "partSpecId": "oct3-tdi-tyres", "installedAt": "2025-04-12", "installedAtKm": 188000, "origin": "replaced"},
  {"id": "ip-golf7-tsi-engine-oil-service", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-engine-oil-service", "installedAt": "2026-07-05", "installedAtKm": 135900, "origin": "replaced"},
  {"id": "ip-golf7-tsi-air-filter", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-air-filter", "installedAt": "2025-11-18", "installedAtKm": 130500, "origin": "replaced"},
  {"id": "ip-golf7-tsi-cabin-filter", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-cabin-filter", "installedAt": "2026-06-01", "installedAtKm": 138000, "origin": "replaced"},
  {"id": "ip-golf7-tsi-spark-plugs", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-spark-plugs", "installedAt": "2023-03-21", "installedAtKm": 108000, "origin": "replaced"},
  {"id": "ip-golf7-tsi-brake-pads-front", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-brake-pads-front", "installedAt": "2024-10-08", "installedAtKm": 125500, "origin": "replaced"},
  {"id": "ip-golf7-tsi-brake-discs-front", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-brake-discs-front", "installedAt": "2024-10-08", "installedAtKm": 125500, "origin": "replaced"},
  {"id": "ip-golf7-tsi-brake-fluid", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-brake-fluid", "installedAt": "2025-03-20", "installedAtKm": 117500, "origin": "replaced"},
  {"id": "ip-golf7-tsi-timing-belt-kit", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-timing-belt-kit", "installedAt": "2021-06-15", "installedAtKm": 95000, "origin": "replaced"},
  {"id": "ip-golf7-tsi-coolant", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-coolant", "installedAt": "2025-06-10", "installedAtKm": 122000, "origin": "replaced"},
  {"id": "ip-golf7-tsi-battery-12v", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-battery-12v", "installedAt": "2024-05-02", "installedAtKm": 120000, "origin": "replaced"},
  {"id": "ip-golf7-tsi-wipers", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-wipers", "installedAt": "2026-08-10", "installedAtKm": 139500, "origin": "replaced"},
  {"id": "ip-golf7-tsi-clutch-kit", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-clutch-kit", "installedAt": "2022-09-27", "installedAtKm": 110000, "origin": "replaced"},
  {"id": "ip-golf7-tsi-tyres", "carId": "golf7-14tsi", "partSpecId": "golf7-tsi-tyres", "installedAt": "2025-05-14", "installedAtKm": 126000, "origin": "replaced"},
  {"id": "ip-cor-e210-engine-oil-service", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-engine-oil-service", "installedAt": "2026-06-18", "installedAtKm": 46000, "origin": "replaced"},
  {"id": "ip-cor-e210-air-filter", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-air-filter", "installedAt": "2025-09-05", "installedAtKm": 39000, "origin": "replaced"},
  {"id": "ip-cor-e210-cabin-filter", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-cabin-filter", "installedAt": "2026-06-18", "installedAtKm": 46000, "origin": "replaced"},
  {"id": "ip-cor-e210-spark-plugs", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-spark-plugs", "installedAt": "2025-09-05", "installedAtKm": 39000, "origin": "replaced"},
  {"id": "ip-cor-e210-brake-pads-front", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-brake-pads-front", "installedAt": "2022-03-10", "installedAtKm": 0, "origin": "factory"},
  {"id": "ip-cor-e210-brake-discs-front", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-brake-discs-front", "installedAt": "2022-03-10", "installedAtKm": 0, "origin": "factory"},
  {"id": "ip-cor-e210-brake-pads-rear", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-brake-pads-rear", "installedAt": "2022-03-10", "installedAtKm": 0, "origin": "factory"},
  {"id": "ip-cor-e210-brake-fluid", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-brake-fluid", "installedAt": "2026-01-15", "installedAtKm": 49000, "origin": "replaced"},
  {"id": "ip-cor-e210-coolant", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-coolant", "installedAt": "2022-03-10", "installedAtKm": 0, "origin": "factory"},
  {"id": "ip-cor-e210-ecvt-fluid", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-ecvt-fluid", "installedAt": "2025-04-22", "installedAtKm": 38000, "origin": "replaced"},
  {"id": "ip-cor-e210-battery-12v", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-battery-12v", "installedAt": "2022-03-10", "installedAtKm": 0, "origin": "factory"},
  {"id": "ip-cor-e210-wipers", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-wipers", "installedAt": "2026-05-20", "installedAtKm": 50500, "origin": "replaced"},
  {"id": "ip-cor-e210-tyres", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-tyres", "installedAt": "2024-04-08", "installedAtKm": 30500, "origin": "replaced"},
  {"id": "ip-cor-e210-shock-front", "carId": "corolla-e210-18h", "partSpecId": "cor-e210-shock-front", "installedAt": "2022-03-10", "installedAtKm": 0, "origin": "factory"}
]
```

## 6. Open points for the app

- Pin a demo clock (`TODAY = 2026-12-13`) or all states drift as real time passes; wear by km does not move without an odometer update.
- Prices are part-only ranges for planning; verify the CTA against a real Autofixer fitment lookup (the VIN lookup is Autofixer's own feature per product.md) instead of showing my example listings as "the" part.
- The three category pages that came back thin (starter battery, tyres, engine oil) should be double-checked on the live site before the CTA promises a "buy now" for them.
- If a hybrid-specific item is worth showing: the hybrid battery cooling-fan filter clogs at 80-180k km per autokarma (250-700 PLN); not added because it is not a scheduled service part.
