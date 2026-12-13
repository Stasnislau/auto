# Autofixer driver app

React Native + Expo SDK 58 + TypeScript take-home. Two screens (Dashboard, "Sprawdź swoje auto"), custom bottom drawer, local JSON, UI in Polish. Architecture and decisions: `docs/architecture.md`. Research: `docs/research/` (`decisions.md` wins over the other research files).

Run: `npx expo start`, then `a` for the Android emulator. Tests: `npm test`. Types: `npx tsc --noEmit`.

## Layers

- `src/domain`: pure TypeScript. No `react`, `react-native` or `expo-*` imports; relative imports only. All wear, state, ranking, zone and tip logic lives here, with tests in `src/domain/__tests__`.
- `src/data`: JSON + typed loaders + `BODY_TYPES` registry. Catalogue (`part-specs.json`) and per-car state (`installed-parts.json`) stay in separate files; wear is never stored.
- `src/state`: `GarageProvider` / `useGarage()`, the one source of app state (car, mileage offset, selected part, inspect mode).
- `src/features/*`: screens and feature UI; features never import each other except `parts-ui`, `part-sheet` and `car3d` (used by `inspect`).
- `src/components`: shared UI kit, no business logic.
- `app/`: Expo Router routes, thin: each renders one feature screen.

Imports go downward only: `app -> features -> components/state -> domain/data/theme/lib`.

## Rules

- Reuse, never copy. Before building any UI element, check the registry below. Missing behaviour goes into the existing component as an option. A new shared component gets a registry row in the same change.
- Tokens only: colours, spacing, radii, type, springs and durations come from `src/theme`. No hex values or magic numbers in components. Part state colours come only from `src/theme/stateStyle.ts`.
- Every visible string is Polish and lives in `src/copy/pl.ts`, with the formatters (`formatKm`, `formatPln`, `formatPct`, `formatDate`).
- Dates: use `DEMO_TODAY` from `src/domain/dates.ts`, never `new Date()` for wear.
- Haptics only through `src/lib/haptics` semantic calls (`tap`, `select`, `open`, `close`, `threshold`, `snapBack`, `success`, `warning`). Sheet haptics are owned by `useSheet`; callers never fire them.
- Every `withSpring` gets an explicit config from `src/theme/motion.ts`. Reanimated 4: `scheduleOnRN` from `react-native-worklets`, not `runOnJS`. Gesture Handler 3 hook API (`usePanGesture`, `useTapGesture`).
- Reduced motion: every animation has a `useReducedMotion()` path.
- Tests check behaviour, not copy, colours or counts. A new domain function ships with a test that fails if its logic breaks.
- No `any`, no `as` casts to silence the compiler, no empty `catch`.
- If a library or someone else's code is the cause of a bug, do not work around it: stop and describe it.

## Component registry

| Component | Path | Use for |
|---|---|---|
| Screen | `src/components/Screen.tsx` | every route's root |
| Text | `src/components/Text.tsx` | all text; no raw `<Text>` from react-native. Scale in `src/theme/typography.ts`: semibold headings and figures (no 700), body 15/22, label 13, caption 12, tabular numerals everywhere |
| Card | `src/components/Card.tsx` | any surface, pressable or not; no shadow; `variant` outlined (default, 1 px border), flat (grey fill, no border), plain (no surface). Do not stack outlined cards: one outlined/flat block per screen area, lists go in flat ListRows |
| Button | `src/components/Button.tsx` | labelled actions; `size` md (48) or sm (40, label type) |
| IconButton | `src/components/IconButton.tsx` | icon-only actions (close, back, chat, send); `variant="primary"` is the orange filled one, `disabled` greys it, `floating` adds a shadow (size 56 for the add-car FAB) |
| StatePill | `src/components/StatePill.tsx` | any display of a PartState: 4-segment life meter + label, no box by default (`filled` adds the grey tag); optional `wear` ratio drives the meter; urgent is the only solid tag |
| ListRow | `src/components/ListRow.tsx` | any tappable row; `variant` card (bordered tile, default) or flat (no border, bleeds 12 px so text aligns to the page edge, `divider` hairline under it; lay flat rows with gap 0); `meta` puts a node (e.g. StatePill) under the title so `trailing` stays a small icon |
| SectionHeader | `src/components/SectionHeader.tsx` | section titles with optional action |
| Dropdown | `src/components/Dropdown.tsx` | single choice from a list (car picker); compact bordered 56 px form control (6 px radius, no shadow) opening an anchored menu panel of 52 px rows, FlatList-windowed (getItemLayout, initialScrollIndex on selection), search field above `searchThreshold` (8) options via `dropdownSearch.filterOptions`; props add `searchable` (forces search on/off), `searchThreshold`, `searchPlaceholder`, `emptyLabel`; no per-row Appear |
| TextField | `src/components/TextField.tsx` | labelled text input with inline error (car edit form) |
| DateField | `src/components/DateField.tsx` | any date input: field showing DD.MM.RRRR, inline calendar (Polish months, Monday first, today ringed, `min`/`max` ISO limits disable days, tap the month title for a year list); maths in `src/domain/calendar.ts`; part date and first registration |
| CatalogField | `src/components/CatalogField.tsx` | known options plus "Inny" revealing a TextField (Dropdown + TextField); `noneLabel` adds a "not chosen" row; part model and engine (`src/data/engineCatalog.ts`); `OTHER_CHOICE` in `catalogChoice.ts` |
| SegmentedControl | `src/components/SegmentedControl.tsx` | 2-4 mutually exclusive options (mileage forecast, inspect mode) |
| Appear | `src/components/Appear.tsx` | staggered entrance |
| WearGauge | `src/components/WearGauge.tsx` | one wear ratio as a ring |
| WearBars | `src/components/WearBars.tsx` | wear series as bars on a 0 to max(100%, tallest) scale; colour by point state (grey while ok, except the `emphasis` "now" bar), optional `valueLabel` per bar and one-line `annotation`, navy 100% marker line; series built by `domain/wearHorizon.ts` |
| Loader | `src/components/Loader.tsx` | any loading state: the orange 4-segment meter fills and clears on loop; fills its parent (flex 1, centred, no touches); fades in and out; options `label` (caption under the meter), `delayMs` (renders nothing before it, so fast loads never flash), `wordmark` (app start: splash-icon wordmark above the meter, same size as the native splash); static under reduced motion; a11y "Ładowanie". App start in `app/_layout.tsx` (`wordmark`, content fades in after), 3D frame in `CarView3D` (`label`, `delayMs`) |
| HapticIndicator | `src/components/HapticIndicator.tsx` | dev display of haptics, mounted once in `app/_layout.tsx` |
| BottomSheet + useSheet | `src/components/BottomSheet/` | the drawer; content passed as children; optional `title` puts the title in the close-button row |
| PartIcon | `src/components/PartIcon.tsx` | the icon of one part by `partKey` (13 keys, car-cog fallback); custom SVGs in `src/components/icons/` |
| FitmentChip | `src/components/FitmentChip.tsx` | the "Pasuje do Twojego auta" status line, check + green text (sheet and dashboard hero); `filled` gives the green pill |
| BodyTypeField | `src/features/car-edit/BodyTypeField.tsx` | "Nadwozie" label + SegmentedControl of the three body types; add and edit forms |
| CarDrawer | `src/features/car-drawer/` | left drawer "Twoje auta": car list (`CarList`) + car edit form; `openAdd()` opens the bottom sheet "Dodaj auto" (`AddCarForm`) from the dashboard header "+" (`AddCarFab` is unused); open with `useCarDrawer().open()` |
| PartsDrawer | `src/features/parts-drawer/` | right drawer "Części": all parts of the car as flat ListRows (StatePill, last replacement, model) + pencil to edit in the same drawer via `PartEditForm` (`src/features/car-edit/`, date, km, model Dropdown + "Inny" TextField); open with `usePartsDrawer().open()` |
| PartRow | `src/features/parts-ui/PartRow.tsx` | one evaluated part as a flat row (bare PartIcon, name, wear, StatePill with meter), `variant="card"` for the old tile, `divider` default on (dashboard and inspect) |
| PartSheet | `src/features/part-sheet/` | part details drawer; open with `usePartSheet().open(partId)` |
| ChatScreen | `src/features/chat/` | support chat (route `app/chat.tsx`): seeded per-car history from `src/domain/chat.ts`, inverted list, `MessageBubble` (left/right, timestamp, `animate` plays `Appear` for sent messages), `ChatComposer` (multiline input + send) |
| CarView3D | `src/features/car3d/CarView3D.tsx` | 3D car with zone hotspots; props in `docs/architecture.md` 6.1 |

## How to add things

- A car: entries in `cars.json`, `part-specs.json`, `installed-parts.json`. No code. (Runtime: the drawer's "Dodaj auto" clones a base model via `src/state/garageAdd.ts`.)
- A part type: a row in `part-types.json` (with its zone), then specs and installed entries.
- A body type: a `BodyType` union member in `src/domain/types.ts` and a `BODY_TYPES` entry in `src/data/bodyTypes.ts`.
- A state or threshold: `STATE_THRESHOLDS` / `partState` in `src/domain/wear.ts`, a row in `stateStyle.ts`, a label in `pl.ts`, a test.
- A screen: a file in `app/` that renders a new `src/features/<name>/` screen.
