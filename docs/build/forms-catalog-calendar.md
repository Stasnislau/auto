# Forms: engine catalogue and calendar

- `CatalogField` (src/components): Dropdown of known options + "Inny" revealing a TextField; used by PartEditForm (part model) and CarEditForm (engine). `OTHER_CHOICE` lives in `catalogChoice.ts`; draft.ts keeps `OTHER_MODEL` as an alias.
- Engines: `src/data/engineCatalog.ts`, keyed by "make model" (Golf, Octavia, C-HR), current engine always kept in the list. Stored as the same label string.
- `DateField` (src/components): inline-expanding calendar under the field; value stays DD.MM.RRRR so parseDate/validation/tests are unchanged. `max=DEMO_TODAY` disables future days. Month title opens a year list.
- `src/domain/calendar.ts`: monthGrid (Monday first), daysInMonth/isLeapYear, parseDisplayDate, shiftMonth. Tests: `src/domain/__tests__/calendar.test.ts`.
- AddCarForm has no engine field; first registration year is now a year Dropdown (30 years back, default current year).
- Mutations: Sunday-first grid, `>= max`, year%4-only leap rule all turn calendar tests red.
- Screenshots: ~/agent-trash/autofixer-build/forms-1.png (engine dropdown), forms-2.png (Inny with text), forms-3.png (calendar), forms-4.png (year list).
