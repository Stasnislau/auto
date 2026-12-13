# Part icons and 2D top-view car (research, 2026-12-13)

Method: glyph maps read from `@expo/vector-icons` (npm latest 15.1.1, MIT; the exact version pinned by SDK 58 was not confirmed, so re-grep `node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/MaterialCommunityIcons.json` after install). Other sets read from the jsDelivr file listings: Tabler 3.58.0, Lucide 1.91.0, Phosphor core 2.1.1, Iconoir 7.12.2, game-icons master. Nothing downloaded.

## 1. Part icons

Legend: `+` exact glyph, `~` generic stand-in, `-` none.
MCI = MaterialCommunityIcons (in @expo/vector-icons, 7448 glyphs). Tabler/Phosphor/Lucide/Iconoir need `react-native-svg` + a per-icon import (or copied SVG path).

| Part | MCI | Tabler | Phosphor | Lucide | game-icons (CC-BY) |
|---|---|---|---|---|---|
| Brake pads | `car-brake-worn-linings` + | - (`car-suspension` no) | - | - | - |
| Brake disc | `car-brake-abs` ~ / `disc` ~ (CD, wrong) | `disc` ~ | `disc` ~ | `disc` ~ | - |
| Tyre | `tire` +, `car-tire-alert` + | `wheel` ~ | `tire` + | - | `tyre`, `flat-tire`, `car-wheel` + |
| Shock absorber | - (`car-cog` ~) | `car-suspension` + | - | - | `spring` ~ |
| Battery | `car-battery` + | `battery-automotive` + | `car-battery` + | `car-battery` + | `car-battery` + |
| Engine oil | `oil`, `oil-level` + | `droplet` ~ | - | `droplet` ~ | `oil-can` + |
| Oil filter | - (`filter` ~) | `filter` ~ | - | `filter` ~ | - |
| Air filter | `air-filter` + | `filter` ~ / `car-fan` ~ | - | - | - |
| Cabin filter | `air-filter` ~ / `car-seat` ~ | - | - | - | - |
| Fuel filter | `filter` ~ + `fuel` | - | - | `fuel` ~ | `fuel-tank` ~ |
| Spark plug | `ev-plug-*` ~ only | `plug` ~ | `plug` ~ | `plug` ~ | `spark-plug` + |
| Timing belt | `cog-clockwise` ~ / `car-turbocharger` ~ | `engine` ~ | `belt` ~ (a belt, not timing) | - | - |
| Wiper | `wiper`, `wiper-wash`, `car-windshield` + | `wiper`, `wiper-wash` + | - | - | - |
| Headlight bulb | `car-light-high`, `car-light-dimmed`, `lightbulb` + | `bulb` ~ | `headlights` + | `lightbulb` ~ | `bulb` ~ |
| Coolant | `car-coolant-level` +, `coolant-temperature` +, `radiator` + | `droplet` ~ | - | - | - |
| Brake fluid | `car-brake-fluid-level` + | `droplet-half` ~ | - | - | - |
| Clutch | `car-clutch` + | `manual-gearbox` ~ | - | - | `gear-stick` ~ |
| Gearbox fluid | `car-shift-pattern` ~ / `oil-level` | `manual-gearbox`, `automatic-gearbox` ~ | - | - | `gear-stick-pattern` ~ |

Other sets: Font Awesome 5 Free (in @expo/vector-icons as FontAwesome5): `car-battery`, `oil-can`, `gas-pump`, `tint`, `cog`, `wrench`, `car-side`, `truck-pickup`, `shuttle-van`. No brake/tyre/filter/wiper, so weaker. MaterialIcons: only `directions-car`, `car-repair`, `battery-*`, nothing part-specific. Iconoir: `car`, `battery-*`, `droplet`, `hand-brake`, `gas-tank-droplet`; weak.

### Verdict
- Best coverage and zero install: MaterialCommunityIcons. 13 of 18 parts have a real glyph: brake pads, tyre, battery, engine oil, air filter, wiper, headlight (3 variants), coolant, brake fluid, clutch, plus radiator and `car-turbocharger`. It also has `car-hatchback`, `car-estate`, `car-pickup`, `van-utility`, `car-side`, `car-sports`, `car-windshield`, `car-door`.
- Gaps in MCI, need a stand-in: brake disc, shock absorber, oil filter, cabin filter, fuel filter, spark plug, timing belt, gearbox fluid.
  - Brake disc: `car-brake-abs` (disc with ring) or a `disc` circle. `disc` in MCI is a CD, so do not use it.
  - Shock absorber: Tabler `car-suspension` is the only exact one. Mixing two sets is visible, so either draw 1 to 2 custom SVGs in the MCI style (24x24, 2px-like filled shapes) or accept `car-cog`.
  - Oil, fuel, cabin filter: `filter` + `oil` / `fuel` / `air-filter` badge, or one shared `air-filter` glyph with different label colours.
  - Spark plug and timing belt: custom SVG (2 icons) or game-icons `spark-plug` (CC-BY 3.0, needs attribution).
- Tabler is the only full-SVG fallback with `car-suspension`, `wiper`, `battery-automotive`, `manual-gearbox`, `engine`. Phosphor has `tire`, `headlights`, `car-battery` but little else.
- No single set covers all 18. Recommendation: MCI for everything it has (render with `<MaterialCommunityIcons name=... />`, colour = state), and draw about 5 custom icons (brake disc, shock absorber, spark plug, timing belt, oil filter) as one `react-native-svg` set in the same weight. Do not mix a third set.

### Licences
- MCI glyphs come from Pictogrammers Material Design Icons: Apache-2.0 for the icons, font under OFL-1.1 (Pictogrammers terms; confirm in the package's LICENSE). `@expo/vector-icons` itself: MIT. No attribution needed in the UI.
- Tabler MIT, Phosphor MIT, Lucide ISC, Iconoir MIT: all fine for a public repo.
- Font Awesome Free: icons CC-BY 4.0, fonts OFL, code MIT (attribution in licence file; already inside @expo/vector-icons).
- game-icons.net: CC-BY 3.0, authors lorc / delapouite / skoll etc. Need an attribution line (credits screen or README). `spark-plug`, `car-battery`, `car-wheel`, `flat-tire`, `oil-can`, `gear-stick`, `tyre`, `fuel-tank`, `spring` exist. Style is dark-heavy and busy, poor at 20 to 24 px.

## 2. Top-view car silhouettes

What I could verify:
- Wikimedia Commons: API searches for "car top view", "sedan top view" etc. returned no usable vector files (only unrelated flags and PDFs). No confirmed per-body-type set.
- SVG Repo: has `car-top-view` pages (e.g. https://www.svgrepo.com/svg/166983/car-top-view, /118529/car-top-view, /21959/sports-car-top-down-silhouette, /393056/car-citroen-top-vehicle), but licences are per item (CC0, CC-BY, "SVG Repo License"), and my fetches were bot-blocked (Vercel checkpoint) for 3 of the 4 pages. The one page I read (166983) states the generic "SVG Repo License". Licence per file must be checked in a browser before use. None is known to come in the 4 body types, and detail level is unknown.
- OpenClipart (CC0): the JSON API returned nothing parseable; not verified.
- Iconoir, Tabler, Lucide, Phosphor `car` icons are side or front view, so not usable. Tabler `car-suv`/`car-4wd` are side view too. MCI `car-side`, `car-hatchback`, `car-estate`, `car-pickup`, `van-utility` are side view and could serve as body-type pickers only, not for tap zones.
- game-icons: `delapouite/city-car`, `jeep`, `surfer-van`, `skoll/f1-car` are side view or perspective, CC-BY, no top view found.

Conclusion: no vetted CC0/MIT top-view set per body type found in the time box. Recommended: draw our own (no licence issue, full control of tap zones, about 1 KB per car).

### Draw one yourself (SVG, nose up, 1 unit = 1 cm)

Common structure (one `<Svg viewBox="0 0 W L">`, each zone a `<Path>` with `onPress` and `fill` from state colour, body outline stroke navy #1B2431):
1. Body outline (one closed path, rounded rectangle with a tapered nose and tail).
2. Wheels: 4 rounded rects 22 x 64, centre on the axle line, 4 units outside the body edge.
3. Zones as separate shapes inside the body: bonnet/engine, windscreen (trapezoid with 2 wiper lines), roof, rear window, boot, front lights x2 (nose corners), tail lights x2.

| Body | W x L | Wheelbase | Front overhang | Zones along Y (from nose) |
|---|---|---|---|---|
| Hatchback | 180 x 400 | 250 | 85 | bonnet 20-120, windscreen 120-170, roof 170-260, tailgate glass 260-300, rear 300-390 |
| Sedan | 180 x 460 | 270 | 90 | bonnet 20-140, windscreen 140-190, roof 190-290, rear window 290-330, boot 330-445 |
| SUV | 190 x 470 | 285 | 95 | bonnet 20-150, windscreen 150-200, roof 200-330, rear glass 330-365, rear 365-455 |
| Van | 200 x 500 | 310 | 90 | cab bonnet 20-100, windscreen 100-160, roof/cargo 160-480 (one zone), rear doors 480-495 |

Sedan outline to start from (viewBox `0 0 180 460`, body x 8..172; wheel rects at x 0..22 and 158..180, y 63..127 front and y 333..397 rear):
`M90 4 C130 4 160 14 166 50 L170 120 L172 200 L172 330 L170 400 C168 440 140 456 90 456 C40 456 12 440 10 400 L8 330 L8 200 L10 120 L14 50 C20 14 50 4 90 4 Z`
Windscreen: `M32 150 L148 150 L138 190 L42 190 Z`; bonnet: `M26 36 L154 36 L146 146 L34 146 Z`; roof: `M42 194 L138 194 L138 290 L42 290 Z`; rear window: `M44 294 L136 294 L148 330 L32 330 Z`; boot: `M32 334 L148 334 L142 430 L38 430 Z`; headlights: `M22 14 L58 10 L54 30 L24 32 Z` and mirrored; wheels `<Rect rx=8 width=22 height=64>`.
Hatchback and SUV: same zones, change the Y table above and widen to 180/190; hatchback has no separate boot (tailgate glass + rear). Van: drop windscreen/rear window split, one cargo roof zone, square rear corners (rx 6).
All shapes are plain polygons/rects, so tap zones are trivial (`onPress` per `Path`, `hitSlop` unnecessary at 40+ px). Mirror: build left half only and `scale(-1,1)` duplicate. Shared 4 files in `components/car-map/` with one props-driven `CarTopView({ body, zoneStates, onZonePress })` is enough.

## Recommendation
- Icons: MaterialCommunityIcons from `@expo/vector-icons` (no install, Apache-2.0/MIT) plus about 5 custom matching SVGs for the missing parts. Do not add a second icon family.
- Silhouette: hand-drawn SVG per the table above. If you prefer a found asset, check licence in the browser for SVG Repo `car-top-view` items (166983, 118529) first; CC-BY needs an attribution line.
