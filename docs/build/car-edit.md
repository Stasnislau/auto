# Car edit

- Data is in memory only: `GarageState.garage` is a copy of the JSON garage; `editCar` replaces it. No backend, nothing persisted, reload resets.
- `src/state/garageEdit.ts`: pure validation (`validateCarEdit`, codes not texts) and `applyCarEdit`. Reducer action `editCar` is atomic: invalid request returns the same state.
- Mileage must be >= every part's install km (parts not in the request count with their stored values). Part install km <= car mileage. No future dates.
- "Wymieniona dziś" fills the part draft with `replacedToday(mileage)`; save applies it. All wear, states, ranking, zones recompute through `GarageProvider` from the edited garage.
- UI: gear in `DashboardHeader` opens `CarDrawerProvider` (left `useSheet` drawer): car dropdown (search always on, `searchThreshold={0}`) + `CarEditForm`. Route `app/car-edit.tsx` removed.
- NextActionCard shows `WearProgress` (new shared component) for the most-due part.
- "Dodaj auto" not built: a new car needs cloned specs and installed parts with consistent install km; a product decision on what a fresh car's parts start as.
- Not verified on emulator: Metro bundle returned 500 from `src/components/BottomSheet/useSheet.ts` (Worklets Babel: 'SpreadElement' as to-be workletized argument is not supported for object hooks), another builder's file.
