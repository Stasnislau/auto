# State pills

Decision: a part state is read as remaining life, not as a mood. Every badge carries a 4-segment wear meter
(like a brake pad or tread gauge): new 4, OK 3, dueSoon 2, replace 1, urgent 0 segments left. Severity runs on one
scale in the brand palette (grey -> navy -> orange 500 -> orange 600 -> rust) instead of green/yellow/orange/red
pastels, and the tag is a 4 px neutral workshop label rather than a tinted pill. Only "Pilne" is a solid fill
(rust #7C2D12, white text), so the one state that needs action is the only loud one; the stock icon zoo is gone.

- StatePill: new optional `wear` (ratio, 1 = end of life) overrides the segment count; name and other props unchanged.
- stateStyle keeps tint/text/marker/icon (used by WearGauge, WearBars, dev-kit); adds segments, solid; markers now the new scale.
- colors.ts: new `stateScale`. Label text navy #1B2431 on #F2F2F4 (~14:1), white on #7C2D12 (~10:1); meter segments are graphics (orange 500 on #F2F2F4 ~3.2:1, others higher).
- Screenshots: ~/agent-trash/autofixer-build/pills-before-0.png (old, part sheet route), pills-after-0.png (new, dev-kit).
- Not checked: no row-level wear passed yet by feature code (they can pass `wear={e.wear.ratio}`).
