# Part drawer content fit, 2026-12-13

Drawer content width is ~320 dp (86% of screen, max 380, minus padding). Fixes:
- `src/features/part-sheet/PartSheet.tsx`: body measured with `onLayout`; gauge size = min(112, 32% of width); `FitmentChip wrap`; facts column `minWidth: 0`.
- Shared, minimal options (re-read right before edit):
  - `src/components/WearGauge.tsx`: `size` is now `number` (was `72 | 112`); from 100 up the ring is thick and the number font is 25% of the size (fits "141%" inside the ring); `numberOfLines={1}`.
  - `src/components/FitmentChip.tsx`: new `wrap` prop, label wraps instead of being cut.
  - `src/components/WearBars.tsx`: threshold label moved out of the plot into a right-aligned legend row above it (navy dash + label), so it never overlaps bars. Affects all WearBars (dev-sheet and PartSheet only).
- Checked on emulator-5556: partfix-5.png (141% in ring, chip wraps, "wymiana" legend above bars).
- Not covered: no unit test (pure layout); tsc errors remaining are only in src/state/__tests__ (other agent's work).
