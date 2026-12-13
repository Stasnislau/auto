# Dropdown rebuild

- `src/components/Dropdown.tsx`: compact bordered field (56 min, 6 px radius, no shadow, chevron 20) + anchored menu panel in a Modal (flips above the field when no room below). Rows are 52 px with hairline dividers, check on the selected row, panel max height 5.5 rows.
- Windowing: FlatList, getItemLayout (fixed 52), keyExtractor, initialNumToRender/maxToRenderPerBatch 8, windowSize 5, initialScrollIndex on selected (not while filtering), memoised Row, stable callbacks. No per-row Appear.
- Search: `src/components/dropdownSearch.ts` (`normalizeQuery`, `filterOptions`: case, diacritic and ł insensitive, all words must match label or sublabel). Test: `src/components/__tests__/dropdownSearch.test.ts` (mutations: ł fold removed, sublabel dropped, every->some all went red).
- Props (all optional additions): `searchable?: boolean` forces search on/off (CarPicker passes `searchable` to show search with 3 cars); `searchThreshold?` (default 8); `searchPlaceholder?`, `emptyLabel?` (default pl.dashboard.carSearch*).
- Proof: app/dev-controls.tsx has a second Dropdown with 300 generated cars.
- Emulator: opened menu verified once on /dev-controls (panel, search, hairlines, flipped placement, list jumped to the end of the 300 — selected-row jump not confirmed, an other session was also driving the emulator and switching screens). Closed screenshot: ~/agent-trash/autofixer-build/dropdown-closed.png; open: dropdown-open.png (last overwritten by a closed-state capture, not representative). Filter/typing not verified on device.

## Close animation
- Open 220 ms / close 180 ms `withTiming` (`ease`), opacity + scale 0.96->1 + 8 px translate toward the field; Modal stays mounted until the close finishes (scheduleOnRN unmount). Reduced motion: opacity-only fade, `sheetTuning.reducedFadeMs`.
- Checked on emulator-5556: open panel scrolls to the selected row (#121 with check); a frame ~90 ms after tapping outside shows the panel half-faded (not gone). Earlier doubt about initialScrollIndex is resolved. A red "TransformError: BottomSheet" toast is another builder's file.
- tsc: only src/state/__tests__/garageReducer.test.ts errors (not mine).
