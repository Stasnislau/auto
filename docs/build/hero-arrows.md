# Hero card stepper

- `attentionParts` (src/domain/ranking.ts): urgent/replace/dueSoon parts in urgency order; `pickNextAction` now shares the same `needsAttention` guard. Exposed as `useGarage().attention`.
- `NextActionCard`: index state tied to the list identity (car switch, edit, mileage forecast resets to 0); chevron IconButtons (size 40) disabled at the ends, counter "1 / 4", hidden when 1 or 0 parts; haptics.select on step.
- Not done: horizontal swipe (optional; skipped to avoid fighting vertical scroll).
- Screenshots: ~/agent-trash/autofixer-build/hero-arrows-0..., c0 (1/4), c1, c2 (3/4).
