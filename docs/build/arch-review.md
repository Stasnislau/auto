# Architecture review

Independent review of the code against the code-architecture and meaningful-tests skills, done while builders were still editing. Ranked by value. Status as of the cleanup pass is in `arch-cleanup.md`.

1. Remaining-life text ("km / months left") built in three places: NextActionCard `detailFor`, chat `chatText`, and duplicate copy keys in `pl.ts`. Fix: one `formatRemainingAmount` next to `formatRemaining`, with formatter tests. **Done.**
2. `WearProgress` component has no importer. **Done (deleted).**
3. Mileage-forecast leftovers: `setMileageOffset`, `mileageOffsetKm` in state, forecast copy. Open.
4. Dead code: `zoneIcon`, `STATE_THRESHOLDS`, several unused copy keys. **Mostly done.**
5. Five dev-only routes (`app/dev-*`) and their lines in `docs/architecture.md`. Open.
6. Features importing each other: CarPicker lived in dashboard but only the drawer used it; the drawer context belongs in state. **CarPicker removed** (replaced by the car list); the rest is open.
7. `carModelLabel(car)` helper for the "make model generation" label (AddCarForm). Open.
8. Add-car and edit-car validation duplicated: one `isKm`, one future-date check, a shared `carForm` copy group. Open.
9. Repeated inline styles; TipCard to split out of the part sheet. Open.
10. Hex literals outside `src/theme` (EngineBayParts, CarScene); a `catch {}` used as a date probe in `garageEdit`; a `pctOf` rounding helper. **`pctOf` done**, the rest open.
11. Weak tests asserting only `length > 0`: `garage.test.ts:27-28`, `evaluate.test.ts:21`. Left for a decision.
