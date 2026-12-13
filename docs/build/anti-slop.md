# Anti-slop pass on the kit

Source: unslop review (items 1-8, 11, 12, 14). Brand fixed: Montserrat, #EA580C accent, 6/16 radii.

- Card, SegmentedControl thumb: shadow removed, 1 px border.
- Screen: top gutter insets.top + 16, bottom insets.bottom + 16.
- Button: radius 6, label bodyStrong, minHeight 48, disabled fill grey-100.
- ListRow: radius 16; selected = tint + 3 px bar (inset 12 top/bottom), border unchanged.
- Dropdown: own bordered field (borderStrong, radius 16, minHeight 56, chevron 20), menu rows 52. Still uses usePressScale.
- Type: new `label` 14/20 semibold (SegmentedControl); `overline` 12/16 semibold, tracking 0.2; tabular numerals on every Text variant.
- WearBars: bars < 1 grey-300, >= 1 brand orange, marker line navy 1 px, marker label at left over a white chip, drawn above bars.
- Tokens: elevation.fab deleted; one red (#DC2626 for colors.danger and chart.gaugeFillBad); spring.press damping 28 (motion.ts, outside the listed files, needed for item 14).
- Not done: item 9 (WearGauge), 10, 13 belong to other builders.
- Callers that uppercase overline text (HealthSummary, CarPicker) still do; with tracking 0.2 uppercase reads tight. Owner: features/dashboard.

## Dropdown.tsx edits made before the scope change (no further edits)
- Card replaced by Pressable + Animated.View field using usePressScale (import changed from Card to usePressScale).
- Field style: minHeight 56, paddingHorizontal 16, paddingVertical 8, borderStrong 1 px, radius 16, no shadow.
- Chevron 24 -> 20 (CHEVRON_SIZE); menu ROW_MIN_HEIGHT 64 -> 52, row paddingVertical 12 -> 8.
- Menu shadow elevation.md and everything else untouched.

## Verification
Emulator render not obtained: the app crashes at load on app/dev-3d.tsx (react-three-fiber / three.cjs process.emitWarning undefined), another agent's file. Before/after screenshots not captured. tsc: only app/dev-3d.tsx errors, none in owned files.
