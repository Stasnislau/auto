# Add car ("Dodaj auto")

- Left drawer: "Dodaj auto" button under the car dropdown swaps the drawer body for `AddCarForm` (`src/features/car-edit/AddCarForm.tsx`). Opening the drawer resets to the normal view.
- Form: base model (existing `Dropdown`, only cars that came with the app, `baseModels`), name, first-registration year, current mileage (`TextField`).
- `src/state/garageAdd.ts`: pure `validateAddCar` (codes, not texts) and `addCar(garage, request)` -> `{ garage, carId } | null`. Reducer action `addCar` is atomic (invalid request returns the same state) and selects the new car.
- The new car clones the base model's specs; every part is installed at `DEMO_TODAY` at the entered mileage, `origin: 'replaced'`, `source: 'manual'`, so all start as "Nowa". Real dates are set later in the edit form.
- Ids: car `custom-<n>` (smallest free n), spec `<carId>-<partKey>`, installed `ip-<carId>-<partKey>`.
- Name: optional nickname in `Car.name`; make, model, generation, engine and fuel come from the base model, body type is chosen in the form (defaults to the base model's). Titles come from `carDisplayName` (see `car-name-body.md`).
- Year validation: integer 1900 .. current year; registration date stored as `<year>-01-01`. Mileage: whole number >= 0.
- In memory only, like edit.
- Verified on emulator-5556: drawer -> Dodaj auto -> empty submit shows field errors -> filled form -> dashboard shows the new car, 11 parts "Nowa", 0%. Screenshots in `~/agent-trash/autofixer-build/add-*.png`. Dropdown listing of the new car not tapped through on device (covered by `garage.cars` feeding `CarPicker`).
