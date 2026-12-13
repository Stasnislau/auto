# Decisions so far

The candidate's decisions after the research round. Where this file and a research file disagree, this file wins.

## Product
- Home screen shows car health for an Autofixer customer: which parts wear out, and the fitting part to buy.
- A dropdown at the top picks one of 3 demo cars. Switching cars changes the whole screen.
- Data is front-end only, in local JSON. Wear is computed on screen. The README states that production needs a real parts database (lifespans, repairability, prices, fitment).
- The whole UI is in Polish.
- Part states: Nowa (just installed), OK, Wkrótce wymiana (due soon), Do wymiany (needs replacement), Pilne (overdue and safety-critical).

## 3D
- 3D car model, with every part selectable.
- One generic model per body type, not per exact car. Each car in the data carries a `bodyType`. Adding a car is data only.
- Models: Kenney Car Kit 3.1, CC0, already in `assets/models/`. Textures are embedded, so each GLB is self-contained.

| Body type | File | Size | Triangles | Wheel z (front / back) |
|---|---|---|---|---|
| hatchback | `hatchback-sports.glb` | 205 KB | 2088 | ±0.81 |
| sedan | `sedan.glb` | 180 KB | 2032 | ±0.66 |
| suv | `suv.glb` | 214 KB | 2474 | +0.76 / −0.56 |
| van | `van.glb` | 183 KB | 2082 | ±0.76 (not used by demo cars) |

- Shared conventions:
  - Y up, front of the car at +Z.
  - Nodes: `body`, `wheel-front-left`, `wheel-front-right`, `wheel-back-left`, `wheel-back-right`. The SUV also has a spare-wheel `wheel-back`.
  - One `colormap` texture atlas per model.
- Tyres and brakes use the wheel nodes. All other parts (engine and oil, battery, filters, wipers, lights, shocks, timing belt) are 3D-anchored hotspots per body type.

## Demo cars, each matching a model we have
- VW Golf VII 1.4 TSI → `hatchback`
- Skoda Octavia III 2.0 TDI, taken as the liftback → `sedan`
- Toyota C-HR 1.8 Hybrid → `suv`. This replaces the Corolla E210 1.8 Hybrid in cars.md. It has the same 1.8 hybrid drivetrain, so the parts data carries over. Adjust the names and keep the "mostly healthy" demo state.
- Future cars only need data plus a body type. The van model is ready for that.

## From the critique, accepted
- The drawer opens from an explicit labelled button as well as from part taps. Inside it:
  - random Polish text that never repeats on the next open
  - a real image
  - a real chart (bars), not only a gauge ring
- A live mileage control recomputes every state, and the list reorders with a layout animation.
- `InstalledPart.source: 'order' | 'manual'`, shown as "Zamówione w Autofixer…". The fitment chip reads "Pasuje do Twojego auta".
- Pure domain functions (wear, state, sorting, random tip) live with no React Native imports and have behaviour tests.
- Healthy-state hero, reduced motion, accessibility labels, and a close button on the sheet.
- The demo date is pinned to 2026-12-13, so the states don't drift.
- Haptics are visible on the emulator through a dev-only haptic indicator pill.

## Process
- After the basic components exist, an unslop review and a front-end review check them before the full build.
- The recording comes from the Android emulator (AVD `Medium_Phone_API_36.1`) via `adb shell screenrecord`, driven by scripted `adb shell input`.
