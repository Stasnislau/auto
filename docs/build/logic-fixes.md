# Logic fixes (review follow-up)
- garage.ts: real calendar dates; lifespan not both null, km/months > 0; price min <= max; unique ids (partKey in part-types); references checked at load (spec.carId, spec.partKey, installed.carId, installed.partSpecId); errors are `Invalid file[i].field: got <value>`.
- tips.ts: randomTip falls back to whole pool, NaN-safe; duplicate tip ids rejected by parseTips.
- evaluate.ts: spec.carId must equal installed.carId. ranking.ts: plain < / > tie-break.
- Tests: new src/data/__tests__/garage.test.ts; tightened wear/tips/evaluate/ranking tests.
- Mutations: 12 direct, 11 red, 1 equivalent (day check redundant with month check); 1 inverse stayed green.
- Note: `npx tsc --noEmit` has errors only in app/dev-3d.tsx and src/features/inspect/* (not ours).
