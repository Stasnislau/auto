# Part drawer chart: "Kiedy wymiana", 2026-12-13

Question the chart answers: when do I need to replace this part?

- Horizon: `src/domain/wearHorizon.ts` (`wearHorizon(spec, wear)`). Six points from now. On the axis that drives the part (km, or months for time-driven parts) the span is km left x 1.3, step rounded up to 1, 2 or 5 x 10^k, never below 1/50 of the lifespan. Overdue parts: span is the larger of half the overshoot and 10% of the lifespan, so the bars keep climbing past 100%. Ratio at a step = current ratio + offset / lifespan; state per step comes from `partState`.
- Scale (`WearBars`): 0 to max(100%, tallest bar) x 1.1, so the "wymiana" line sits just under the top of the tallest bars.
- Colour: the "teraz" bar wears its own state colour; later bars are neutral grey until the part reaches dueSoon, then dueSoon / replace / urgent from `stateStyle`.
- Labels: value (`92%`) on "teraz" and on the first bar at/over 100% (overdue: on the last bar). Annotation above the plot: "wymiana za ~4 000 km" or "po terminie o 16 400 km". X labels: "teraz", "+2k", "+500", months "+2m".
- Motion: bars grow with `draw` tokens, value labels fade in with their bar; reduced motion sets everything final at once.
- WearBars new optional props: `annotation`, point `valueLabel`, point `emphasis`. The dev-sheet consumer is unchanged and still renders; its bars now take colours from point state.
- `wearSeries` and `WearPoint` are no longer used by the drawer (left in `wear.ts` with their test).

Deviation from the brief: x labels use "+2k" instead of "+2 tys." because "+10 tys." did not fit a 46 dp column at 320 dp.
