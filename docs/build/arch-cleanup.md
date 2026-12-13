# Arch cleanup notes

## Phase 1 (done)
- pl.ts: `formatRemainingAmount(r)` added; `formatRemaining`, NextActionCard `detailFor`, chatText use it. Chat facts carry `remaining` from `remaining()`; chat text = status + `formatRemaining(...)` (one axis, also says "po terminie" for overdue; before it printed nothing when overdue and could print both km and months).
- Copy deleted: hero.leftKm/leftMonths/monthsShort, chat.leftKm/leftMonths, dashboard.progressA11y/progressLeft, countUrgent/Soon/Ok, hero.urgent/replace/dueSoon/healthy/urgentDetail. `hero.replaceDetail` kept: app/dev-kit.tsx uses it (phase 2).
- WearProgress.tsx deleted (no importer), registry row removed.
- `zoneIcon` removed (stateStyle + theme/index).
- `pctOf(ratio)` in domain/wear.ts ('worklet'), used by formatPct and WearGauge.
- SectionHeader `action.tone: 'brand' | 'neutral'`; TopParts uses neutral. Not checked on a device.
- Chat test `reports fewer km left when the mileage grows` still reads `kmLeft`/`monthsLeft` facts, so I kept those two fields in ChatPartFacts (now unused by chatText). Proposal: point that test at `remaining` and drop the fields. Not edited (rule 12).
- Mutations: floor months, left/over swap, raw km in chat: each red (2/1/1). Text change of "mies.": green after making tests unit-text-free.
- Weak tests for the candidate (untouched): garage.test.ts:27-28, evaluate.test.ts:21 (`length > 0`).
- Checks: `npm test` 23 suites / 215 tests green. `npx tsc --noEmit`: one error in src/features/part-sheet/PartSheetProvider.tsx(60,23) 'series' missing in PartSheetProps (chart builder's work in progress, not mine).
