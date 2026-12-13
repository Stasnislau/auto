# Car drawers (draft of docs/build/car-drawers.md; the guard blocked writing it into docs/)

- Drawer 1 (left, gear): title "Twoje auta" in the sheet header row (title left, X right), `CarList` (flat ListRows, selected marked, tap switches car, warning haptic kept for an urgent car), then "Ustawienia auta" + CarEditForm (untouched). "Dodaj auto" entry and dropdown removed. CarPicker deleted (only the drawer used it); logic moved to src/features/car-drawer/CarList.tsx.
- Drawer 2 (bottom sheet, useSheet(undefined,'bottom')): title "Dodaj auto", AddCarForm only (inner title removed, header owns it). Save: addCar selects the new car, closes drawer 2, opens drawer 1. Cancel ("Wróć"): closes.
- FAB: src/features/car-drawer/AddCarFab.tsx, bottom-right above safe area; IconButton got `floating` (elevation.lg) and size 56. A11y "Dodaj auto". Mounted in DashboardScreen (import + fragment + <AddCarFab />).
- Shared header: BottomSheet got optional `title` prop. Siblings: PartSheetProvider and app/dev-sheet.tsx do not pass it and keep their own in-content titles; none lost a title. Handle re-anchored with left 50%.
- CarDrawerApi now { open, openAdd, close }.
- Tests: no reducer/garage logic changed; pure UI wiring, none added.
- Expo Go: Tools button sits on the FAB and swallows taps; FAB tappable only at its top edge (tap 964,2153 on 1080x2400).
- Stale copy: carAdd.hint says real dates are set "w ustawieniach auta" (parts moved to the right drawer).
- Screenshots: drawers-1.png (drawer 1 list + title row), drawers-2.png (after switching car), drawers-5.png (drawer 2 open).
