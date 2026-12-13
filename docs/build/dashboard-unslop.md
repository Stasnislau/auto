# Dashboard unslop

Direction: one verdict, one action, a quiet list. Orange only on the primary button.

- DashboardHeader: tip icon (Feather `info`, a11y "Porada dla Twojego auta") before chat and settings; opens the same part sheet (tip, image, chart) in one tap. Disabled when the car has no parts.
- DashboardScreen: sections hero (HealthSummary + NextActionCard), TopParts, inspect row. The big "Porada" button is gone. Inspect entry is a flat ListRow with a neutral icon (orange tile removed). Rhythm: 24 header, 16 inside hero, 32 between sections.
- HealthSummary: no card; verdict as `title` plus one counts line with state dots.
- NextActionCard: one flat card: gauge, part name, one status line, fitment text, one orange button. Removed: overline PILNE, progress bar, "zostało" line.
- TopParts: rows gap 0 (hairline dividers come from PartRow flat).
- Overdue: `src/domain/remaining.ts` (`remaining(part)`) gives left / over / atLimit on the axis that drives wear; `formatRemaining` in pl.ts. Hero and rows say "Po terminie o 16 400 km" / "Zostało ok. 9 600 km". Overshoot = (ratio - 1) * lifespan, since Wear.kmLeft is clamped to 0 (Wear type untouched, other tests build Wear literals).
- PartRow (parts-ui, also used by inspect): subtitle is now only the remaining line, one shape on every row; pct stays in the a11y label and the gauge/pill. Old `leftText` removed.
- Tests: src/domain/__tests__/remaining.test.ts (4). Mutations: sign of overshoot flipped -> 2 red; `<=` at the limit -> 1 red; axis swapped -> 3 red; a colour constant changed -> green.

Not done / for coordinator
- Screen top inset: header title sits under the status bar (y~60px on 1080 wide); Screen.tsx is the shared agent's.
- SectionHeader action "Wszystkie części" is brand orange text: second orange on screen; a neutral/secondary tone variant would fix it.
- BottomSheet opens from the left edge on the emulator; not my file.
- tsc: errors only in src/features/car3d (CarScene `look` prop), another builder's.
Shots: ~/agent-trash/autofixer-build/dash-unslop-before-1.png (device was on another screen, no usable before of the old dashboard), dash-unslop-after-2.png, dash-unslop-after-tip5.png.
