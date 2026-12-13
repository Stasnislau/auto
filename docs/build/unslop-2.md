# Unslop 2: global layer

Direction: workshop label, not app template. Character: exact, plain, a little industrial. Signature: the 4-segment wear meter. Moment: the part icons.

- typography.ts: Montserrat 700 dropped everywhere; headings/figures semibold, body 15/22 regular, label 13, caption 12. Sizes 48/32/24/18/15/13/12. Negative tracking only from 18 px up. Tabular numerals were already on Text.
- Card: `variant` outlined (default) | flat (grey fill) | plain.
- ListRow: `variant` card (default) | flat (no border, 12 px bleed so text sits on the page edge) + `divider` hairline. Trailing slot is vertically centred.
- PartRow: flat by default with divider, bare PartIcon (28 px, textSecondary; rust for urgent/replace), pastel tile and Feather octagon gone; StatePill gets `wear` so the meter follows the ratio. `variant="card"` restores the tile row.
- StatePill: no grey box by default (`filled` brings it back); urgent still solid rust; label uses `label` type.
- FitmentChip: check + green text, no pill by default (`filled`).
- Button: `size` md|sm. SectionHeader action uses `label`.
- Icons: no new dependency; PartIcon (MaterialCommunityIcons + custom SVG) was already there but PartRow did not use it. `zoneIcon` in stateStyle is now unused by PartRow (still exported, used by nothing else found).

For the dashboard agent (src/features/dashboard/*):
- TopParts: wrap rows with gap 0 (divider already inside each PartRow); the 8 px gap now shows under the hairline.
- NextActionCard: `<Card variant="flat">` or `plain` instead of outlined; `<FitmentChip />` is now bare text; `<Button size="sm">` available. Callers that do `.toUpperCase()` on overline (HealthSummary, CarPicker) should drop it, overline is sentence case now.

Not checked: dashboard route (other agent's work in flux, device showed chat), dark states, dev-kit still shows old ListRow tile demo.
Checks: tsc clean, npm test 176/176. Shots: ~/agent-trash/autofixer-build/unslop2-after-part.png, unslop2-after-part2.png, unslop2-after-kit.png (no usable "before": app was on chat/splash).
