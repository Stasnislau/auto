# Part icons build

- src/components/PartIcon.tsx: 13 keys. MCI glyphs (verified in installed glyphMap, typed via ComponentProps name): tire, car-brake-worn-linings, car-brake-fluid-level, oil, car-battery, air-filter, wiper. Fallback car-cog.
- src/components/icons/: BrakeDisc, ShockAbsorber, SparkPlug, TimingBelt, FuelFilter, CabinFilter (react-native-svg, 24 viewBox, stroke 2 from types.ts, colour via prop only).
- Check: tsc strict on PartIcon.tsx via temp tsconfig (project has no tsconfig yet): clean. Preview screenshot: /Users/stanislauryzhkou/agent-trash/playwright/autofixer-icons2.png
- Registry row added to CLAUDE.md.
- Note: custom icons are outline, MCI glyphs are mostly solid; slightly lighter weight.
