# Autofixer

A car-health dashboard for an Autofixer customer: which parts of the car wear out, how much life is left, and which replacement part fits. It is an Expo SDK 58 / React Native 0.88 / TypeScript app with a Polish UI. It runs in Expo Go on an Android emulator, reads local JSON, and has no backend.

## Screens

- **Dashboard.** A hero card steps through the parts that need attention, with arrows. Below it come the top parts and a counter of parts that are urgent, due soon or fine. The header holds the support chat and the two drawers.
- **Left drawer: cars.** Lists the cars and opens the car edit form (name, mileage, first registration, engine, body type, and per part the install date and mileage). A floating **+** ("Dodaj auto") adds a car. Every part of an added car starts as new at the mileage you enter.
- **Right drawer: parts.** Per part: replacement date, km at replacement, and the part model, with "Inny" for a model that is not in the list.
- **Part drawer.** A random tip (it does not repeat on the next open), an image, and a wear chart.
- **3D inspect.** The car is drawn as a see-through "ghost" shell. Orbit with one finger, tap a part to centre the camera on it.
- **Support chat.** Scripted, no AI. The history quotes the car's real numbers, and sending a message gets an automatic reply.

## Run it

Requires Node and an Android emulator with Expo Go installed.

```
npm install
npm start
```

`npm start` runs `expo start` (Metro on its default port, 8081). Press `a` in the terminal, or run `npm run android`, to open the project in Expo Go on the emulator.

Two Expo Go quirks:

- Expo Go ignores the app's own splash screen and icon. The branded splash only shows in a development or standalone build.
- The floating "Tools" button of Expo Go can cover the floating **+**. Hide it in the Expo Go developer menu, or drag it aside.

## Tests and checks

```
npm test
npx tsc --noEmit
```

`npm run typecheck` is the same as the second command. At the time of writing: 25 suites, 230 tests, and no type errors.

The tests check behaviour: wear calculation, part states, ranking by urgency, remaining life, the facts the chat quotes, and validation of car edits. The builders checked that each test fails when the code it covers is deliberately broken.

## Key decisions

The full list is in [docs/research/decisions.md](docs/research/decisions.md). The ones that shape the code:

- Wear is computed on the client from local JSON. Only installs are stored, never wear.
- The demo date is pinned to 2026-12-13, so states do not drift between runs.
- There is one generic 3D model per body type (hatchback, sedan, SUV, van), not per exact car. A car carries a `bodyType`, so adding a car is data only.
- The UI is in Polish. All text lives in `src/copy/pl.ts`.
- Domain functions (wear, state, ranking, tips, chat) are pure and import nothing from React Native, which keeps them easy to test.
- An earlier mileage-forecast slider was removed. Users edit real mileage and install data instead, and every number on every screen recomputes.

## Known gaps and next steps

- **No persistence.** Car edits, added cars and chat messages live in memory and reset when the app restarts. Messages are also lost when you leave the chat.
- **Parts data.** Production needs a real parts database (lifespans, prices, fitment) and a backend. The JSON here is demo data for three cars.
- **3D realism.** The Kenney models are stylised and have one material each. A licensed model pack (for example from Sketchfab), one per body type, would look more realistic.
- **Open review items** (see [docs/build/arch-review.md](docs/build/arch-review.md)): mileage-forecast leftovers in the state (`setMileageOffset`, `mileageOffsetKm`), five dev-only routes under `app/dev-*`, add-car and edit-car validation that is duplicated instead of shared, and hex colours inside the 3D files instead of the theme.
- **Not tested on the emulator:** adding a car with invalid input, and changing the body type together with the 3D model (see [docs/build/qa-run.md](docs/build/qa-run.md)).
- **Naming.** A part has a long name (hero, drawer, chat) and a short name (list rows).
- **Copy.** Some keys in `src/copy/pl.ts` are unused.
- The seeded chat messages carry fixed demo times.
- **3D touch on a physical phone.** Taps on part markers and the orbit drag work on the Android emulator but did not react on a physical Samsung phone in Expo Go. The tap and drag thresholds were widened as a first step; the root cause is not confirmed yet.
- **3D highlighting.** Parts are marked with coloured rings, which read as too loud. The next step is to tint the part meshes themselves by state and drop the rings.

## Project layout

| Path | Contents |
|---|---|
| `app/` | Expo Router routes: dashboard, `inspect`, `chat`, and the `dev-*` playgrounds |
| `src/domain/` | Pure logic: wear, remaining life, ranking, tips, chat facts, car names |
| `src/state/` | Garage reducer and provider; add-car and edit-car logic |
| `src/features/` | One folder per feature: `dashboard`, `car-drawer`, `car-edit`, `parts-drawer`, `part-sheet`, `inspect`, `car3d`, `chat`, `parts-ui` |
| `src/components/` | Shared UI kit (buttons, dropdown, bottom sheet, wear gauge and bars, icons). The registry is in [CLAUDE.md](CLAUDE.md) |
| `src/data/` | Local JSON (cars, installed parts, part catalogue, tips) and typed loaders |
| `src/copy/`, `src/theme/` | Polish copy; colours, typography, motion |
| `assets/models/` | 3D models (`.glb`) per body type and per part |
| `docs/` | Architecture, research, and build notes |

## Credits

3D car models: [Car Kit 3.1](https://www.kenney.nl) by Kenney, licensed CC0. The licence file is `assets/models/KENNEY-LICENSE.txt`.
