# Autofixer take-home: adversarial critique of the "car health + 3D model" concept

- Started: Sun Dec 13 19:30:50 CET 2026
- Finished: Sun Dec 13 19:32:51 CET 2026
- Read: product.md, brand.md (first 250 lines), motion.md, cars.md (still in progress when read, "Work finished" empty). model3d.md did not exist yet, so every 3D statement below is judged from the concept description plus general knowledge of expo-gl / react-three-fiber. Items marked (verify) rest on memory, not on a source I opened. No web lookups were done for this critique; the product facts come from the research files.

Verdict in one paragraph: the product idea (car state -> most urgent part -> "Dobierz część", fed by fitment) is the strongest thing in the plan and fits Autofixer better than anything in the competitor set. The 3D model with selectable parts is the weakest part: it consumes the whole budget, sits on the riskiest platform (Android emulator, GL), is not what the brief grades, and most of the parts you want to select (oil, battery, filters, timing belt) are not visible on a car's exterior anyway. Keep the idea, replace the 3D with a cheap 2D drawing or none, and spend the saved hour on the things the brief literally grades: hierarchy, motion, haptics, clean data/logic separation.

---

## 1. Risks, ranked

### R1. 3D scope will eat the two hours (probability high, impact fatal)
- Six body types means six models, each needing named meshes per part, correct scale and a consistent orientation. You will not find six free GLBs with separable `brake_pad_front`, `battery`, `oil_filter` meshes. Real car models are one fused body mesh plus wheels; engine bay parts are often absent entirely. So "every part selectable via meshes" is mostly fiction, and the fallback "3D-anchored hotspots" means you hand-place coordinates per model per part (6 x 10 = 60 anchors, plus a projection-to-screen overlay that follows the camera).
- Free model licensing (CC-BY needs attribution, many "free" Sketchfab models are non-commercial or editorial only) is one more thing a reviewer can check. A GLB also makes the repo heavy and slows `npm install` / bundling.
- Best case for 3D done right on this stack is 60 to 90 minutes with an agent, for one model, with no picking logic. That is half the budget for a feature nobody asked for.
- Cost if it fails: you ship nothing in the top 40% of the screen, or a model that jitters at 8 fps in the recording.

### R2. 3D on the Android emulator (high probability of bad frame rate and breakage)
(verify all, from memory)
- expo-gl on an AVD runs through emulated GLES. Even with "Hardware GLES 2.0" it is often 10 to 25 fps for a textured model, and Apple-silicon Mac AVDs behave differently from x86 ones. Your motion spec (springs, staggered entrance, drag-to-dismiss) is judged in the same recording; a laggy GL view on the home screen starves the UI thread the sheet gesture needs.
- react-three-fiber/native + three on RN has a long tail: `GLTFLoader` needs `Blob`/`FileReader`/`TextureLoader` shims; textures commonly fail silently; no MSAA on EXGL; three version has to match what @react-three/fiber expects; `expo-asset` resolution for `.glb` needs a Metro config tweak. Each is a 5 to 20 minute detour and none is visible in a diff the reviewer admires.
- First GL frame after cold start takes a second or two (context creation, model parse). The brief says "what the driver sees when opening the app". The first impression becomes a blank box, then a pop-in. You would need a skeleton, which is more scope.
- The reviewer has to run it. If it only works with a dev client, a pinned `three`, or on one specific AVD, you lose the "open the repo, `npx expo start`, press `a`" test, which probably happens before anyone reads your code.

### R3. It is graded on the wrong axis (medium-high)
The brief lists: taste and detail, motion and haptics, whether the home-screen idea makes sense for a driver, code and logic, AI workflow, communication. "Better less but polished than much and raw." A 3D car with a tinted mesh is a rendering demo; it adds zero points under "code and logic" and risks points under "taste" (low-poly look next to a clean Montserrat/orange/navy UI). It also directly contradicts the "less but polished" sentence.

### R4. The drawer must satisfy the brief literally (medium, cheap to fix)
Check against the text, item by item:
- "a button that opens a drawer": your concept opens the sheet by tapping a part or "a button". Make sure there is one obvious, labelled button (for example "Szczegóły" on the hero card or a FAB "Porada") that opens it. Do not rely on part taps alone; a reviewer looking for "the button" must find it in 2 seconds.
- "random text, different on each open": a part-specific tip pool of 2 to 3 tips per part will often repeat when you reopen the same part, and a reviewer will tap the same part twice. Rule: random from the pool, never equal to the previous one (store last index). Verify with a unit test (two draws never equal; pool of 1 handled).
- "an image": a "part image" needs 6 to 10 assets. Sourcing them costs time and licence risk. Cheaper: one generated or illustrated header per part category, or a single branded illustration. Make sure it is an actual image (expo-image, with placeholder/fade), not an SVG icon, or the reviewer can say "that is an icon, not an image".
- "a chart element": a ring gauge is a progress indicator. A strict reviewer can say it is not a chart. Put in one unambiguous chart (bars or a line with axes/labels, ideally data-driven), and keep the ring as decoration if you like. See addition A4.

### R5. Haptics cannot be demonstrated (certain on emulator, medium impact)
- No haptic is perceptible in an AVD recording. A reviewer who only watches the 30 to 60 s video sees none of it. Your dev toast ("haptic: threshold") helps but is a debug overlay in a polished app: if it is always on, it hurts taste; if off by default, the video does not show it.
- Fix: a visible but designed affordance, such as a small "Haptics" toggle in the header menu that shows a brief pill only when on, switched on in the recording; plus a README table, plus a short real-phone clip (even a phone screen recording with the touch indicator on) if you have a device. Say plainly which moments were verified on hardware and which were not.

### R6. Does the home screen make sense for THIS company's driver? (medium; the answer is "yes, if you fix one thing")
- Good: Autofixer sells parts and has fitment data; "car state -> exactly the part that fits -> buy" is the gap nobody covers (product.md section 4). Keeps the driver engaged between purchases, which is the stated purpose of the app.
- Weak point: where does the installed date and km come from? A real driver does not know "installed 14 months ago". Without an answer the reviewer thinks the wear numbers are invented, because they are. The answer is something only Autofixer has: order history ("kupione w Autofixer 12.03.2025, przebieg 142 300 km"). Model the installed instance with `source: 'order' | 'manual'` and show it ("na podstawie Twojego zamówienia"). That single line turns a gimmick into a product argument.
- Second weak point: all values are estimates and "Pilne" on brakes carries a safety implication. Label as "Szacunek na podstawie przebiegu i terminu" and avoid frightening copy without a basis. Reviewers from a company that sells brake pads will notice.
- Third: Autofixer sells parts, not labour. Do not drift into "find a mechanic", booking, or repair-quote features.

### R7. Time budget is already over even without 3D (high)
Honest minute count for a candidate working with an agent, with emulator iteration:

| Block | Min |
|---|---|
| Scaffold, fonts, tokens, run on AVD, fix SDK 58 / GH 3 surprises | 15 |
| Data JSON (3 cars, 6 to 8 parts), types, pure wear/state/urgency fn + tests | 20 |
| Home UI: header + car picker, hero CTA, list, state styling, entrance motion | 30 |
| Custom sheet (spring, pan dismiss, backdrop, stagger) | 25 |
| Chart + gauge | 12 |
| Haptics module + moments | 8 |
| Polish pass (spacing, press states, a11y labels) | 10 |
| README, 3 to 5 sentence decision note, recording, transcript export | 15 |
| **Total** | **135** |

That is 15 minutes over, with no 3D, no car illustration, no extras. So the must-ship list must be smaller than it feels. Cutting the 3D is not optional; trimming parts to 6 and one sheet variant is.

### R8. The new-stack risk (medium)
Expo 58, Reanimated 4.7 + worklets split, Gesture Handler 3 hook API (`usePanGesture`, renamed callbacks, `scheduleOnRN`). Training data and tutorials mostly describe the old API, so the agent will write `runOnJS` and `Gesture.Pan()`. Budget the first 15 minutes to prove the sheet pan works on the AVD (motion.md section 7 already says so). Do that before anything else, because the sheet is the one requirement you cannot trade away.

### R9. The live 30-minute extension (medium)
The interview extends the app live with an AI agent. A 3D scene with mesh names and a camera is the worst thing to extend under pressure ("add a part" means touching a GLB). Clean data + pure functions + token-driven styling is the best thing to extend. See section 5.

### R10. Smaller ones
- Cars: three real models with real-looking intervals are a plus, but cars.md intervals come from a commercial aggregator and conflict between sources. Mark demo data clearly ("dane demonstracyjne") so nobody takes a Corolla's invented state seriously. Fewer cars is fine; three is already enough to show the logic.
- Accessibility: orange `#EA580C` with white text is 3.56:1 (brand.md). Use the 18px bold rule or `#C2410C`; write it in the README as a deliberate choice, it reads as detail.
- Polish-only UI is right, but the README and decision note should be English or bilingual enough for whoever reviews; the email language decides this. (assumption)

---

## 2. What a reviewer would find weak or gimmicky, and what would impress

### Weak or gimmicky
1. A 3D car as the hero of a parts-marketplace app. It looks like "I wanted to show three.js". It does not make the driver's next action clearer; it makes the first screen heavier.
2. Tinted car parts as a state display. Color-only states fail for color-blind users and are low-density compared to a labelled list. Fine as a secondary cue, never the only one.
3. Selecting engine-bay parts on an exterior model. Oil, filters, timing belt, battery, shocks cannot be seen from outside, so they cluster in an arbitrary hotspot. It reads as decoration.
4. Ten parts per car is a lot of invented data. A reviewer cannot judge ten catalogue entries but can see ten rows of near-identical cards and call it filler. Six distinct, well-chosen parts show the logic just as well.
5. "Random car tip" in Polish: fine, it is required, but if tips are generic ("dbaj o auto") it reads as filler. Tips should be specific and a little useful ("Klocki z przodu zużywają się szybciej niż z tyłu, bo przejmują ok. 70% hamowania").
6. A wear percentage shown to one digit of false precision ("73%") computed from invented dates. Show the percentage rounded and a plain statement ("zostało ok. 4 200 km").
7. Dropdown car picker: the dropdown is the least tasteful control on mobile. A horizontal car switcher, a segmented control, or a bottom-anchored chip fits a "garage" better and gives you a nicer animation moment (list reorders, hero cross-fades).

### What impresses
1. One clear hero action with a reason: "Klocki z przodu: Pilne. Zostało ok. 400 km. Dobierz część - pasuje do Twojego auta." Everything else supports it. This answers "does it make sense for a driver" in one glance.
2. Visible, correct logic: switching cars reorders the list and changes the hero, with a spring layout animation, so data -> view is obviously real.
3. A pure `wear(part, car, now)` function with a handful of meaningful unit tests (boundaries between states, km vs months whichever is worse, a part that does not exist on a hybrid). Almost nobody ships tests in a 2-hour take-home; this is a differentiator for the "code and logic" criterion, and it makes the AI-session story credible.
4. Data model that shows thought: catalogue (static) vs installed instance (per car), `source: 'order' | 'manual'`, fitment only through `appliesTo` (fuel/body/drivetrain), so a Corolla hybrid has no timing belt row. Explain it in the decision note in one sentence.
5. Motion that is consistent: one spring token set, backdrop and home-screen scale derived from one `translateY`, haptics from one wrapper. motion.md is already strong on this; the risk is only that it is more than fits in the time. Pick the 3 best moments and make them perfect.
6. An honest README: what was verified where (emulator vs device), what was cut and why, what the next steps are. Reviewers at a startup read this more than the code.
7. Restraint: white background, navy text, one orange accent, Montserrat bold hierarchy, real spacing scale (4/8/12/16/24). It will look more premium than any 3D.

---

## 3. Concrete additions and cuts

Cost = estimated minutes of candidate time with an agent. Payoff = effect on the graded criteria (H high, M medium, L low). Tag: do now / stretch / README.

### Cuts

| # | Cut | Saves | Tag |
|---|---|---|---|
| C1 | Drop the 3D model entirely. Mention it in README "next steps" and say why (GL on emulator, mesh data not available). | 60 to 90 | do now |
| C2 | Replace with a single stylised SVG side-view car (3 outline variants: hatch, kombi, sedan) with 4 pulsing hotspots (front wheel, rear wheel, bonnet, windscreen), or skip the car drawing and use a health ring/summary. | cost +20 if drawn | stretch (see Ranking) |
| C3 | Parts from 10 to 6 (brake pads, engine oil, battery, tyres, wipers, timing belt or spark plugs depending on car). | 8 | do now |
| C4 | Body types from 6 to the 3 that match the demo cars. | 5 | do now |
| C5 | Drop gorhom, victory, skia (already decided in motion.md). | 0 | do now |
| C6 | Dark mode (token pair exists in brand.md). Only if the tokens go through one theme hook; otherwise README. | 25 | README (or stretch) |
| C7 | Count-up TextInput trick for the gauge number. If it fails on the AVD in 10 minutes, drop it and fade in the final number. | 10 | do now (timebox) |

### Additions

| # | Addition | Cost | Payoff | Tag |
|---|---|---|---|---|
| A1 | Mileage control in the header or hero ("Przebieg: 142 300 km") with a small stepper or a slider; changing it recomputes every state live, with the list reordering by `LinearTransition` and the hero cross-fading. This is the single best "simple interaction that changes the screen". Replaces the need for 3D as the "wow". | 15 | H (logic, motion, "state depends on data") | do now |
| A2 | Installed instance carries `source: 'order' \| 'manual'`, with the line "Zamówione w Autofixer, 12.03.2025" in the sheet. | 5 | H (product sense) | do now |
| A3 | "Dobierz część" CTA opens the sheet with the part and a mock "Pasuje do: Octavia III 2.0 TDI" fitment chip; price in PLN from the catalogue (price range, no cart). | 8 | H | do now |
| A4 | One real chart in the sheet: "Zużycie w najbliższych 5 000 km" as 6 bars (now, +1k ... +5k) coloured by state, staggered `scaleY`, with axis labels and a "wymiana" marker line at 100%. It is data-driven (calls the same wear function with projected mileage), literally a chart, and cheap in plain Views or SVG. Keep the ring gauge as the sheet's hero number. | 15 | H (satisfies "chart" literally, reuses logic) | do now |
| A5 | Tip randomiser with no-immediate-repeat guarantee + a pool of 12 to 18 specific tips (generic + per-category), with a test. | 8 | M | do now |
| A6 | Cost forecast: "Najbliższe 6 miesięcy: ok. 1 240 zł" as a small line under the hero (sum of catalogue prices for parts reaching 100% within N months at an assumed 1 200 km/month). Uses the same projection as A4. | 12 | M-H (shows the car as a budget, relates to purchases) | stretch |
| A7 | Empty/healthy state: all parts OK -> calm hero "Wszystko w porządku. Następny przegląd za 3 mies." with a different haptic (`success`) and a muted colour. Needs a fourth demo state; the Corolla can be the "all good" car. | 8 | H ("state depends on data", the brief says it explicitly) | do now |
| A8 | First-run state: no car selected -> "Zacznij od wyboru auta!" (their own phrase) with the three demo cars as large cards. Doubles as the car picker. | 15 | M | stretch |
| A9 | "Since last visit" strip: "Od ostatniej wizyty: +820 km, 1 część przeszła na Wkrótce wymiana". Needs a stored `lastSeen`; fake with JSON field. | 12 | M (retention story) | stretch |
| A10 | One-tap reorder of a previously bought part: sheet shows "Kupiłeś: Brembo P 85 114, 289 zł" with "Zamów ponownie". Needs order history in JSON; no checkout. | 10 | H for product sense (it is exactly Autofixer's loop) | stretch (cheap if A2 exists) |
| A11 | Skeleton loading on first mount (fake 600 ms delay) with shimmer. Looks polished but is theatre in a local-data app; a reviewer may call it fake latency. Only if the model/image actually loads. | 10 | L | skip, README |
| A12 | Pull-to-refresh. Nothing to refresh without a backend. | 5 | L | skip |
| A13 | Reduced-motion path (already specified in motion.md 4.9) | 5 | M ("detail") | do now (it is mostly `useReducedMotion` branches in two components) |
| A14 | Accessibility: `accessibilityRole`, `accessibilityLabel` on cards/buttons with state text ("Klocki z przodu, pilne, zostało 400 km"), `accessibilityViewIsModal` and a close button on the sheet (swipe-only dismiss is an a11y miss), min touch target 44. | 10 | M | do now |
| A15 | Dark mode | 25 | M | README / stretch |
| A16 | Dev "haptics" pill toggle (see R5), designed, off by default, on in the recording. | 8 | M-H (makes haptics visible to graders) | do now |
| A17 | Car picker as horizontal chips or swipeable garage rather than a dropdown. | 8 | M | do now (if cheap) |
| A18 | Scroll-collapsing header | 12 | L | skip |
| A19 | Persist chosen car and mileage with AsyncStorage | 6 | L-M | stretch |
| A20 | Locale/currency formatting with `Intl.NumberFormat('pl-PL', {style:'currency', currency:'PLN'})`, non-breaking spaces in "142 300 km". Cheap, shows detail. | 3 | M | do now |

---

## 4. Scope and priority

### Must ship in 2 hours (in this order; stop adding when the clock says so)
1. Scaffold + Montserrat + tokens + prove `usePanGesture` + spring on the AVD (15)
2. Types + JSON (3 cars, 6 parts, tips, 1 image per category) + pure `evaluate()` and `projectWear()` + 6 to 8 meaningful tests (20)
3. Home: header (car chips + mileage), hero urgent-part card with the "Dobierz część" button, parts list sorted by urgency, state chips/badges with text AND colour, entrance animation (30)
4. Mileage change -> live recompute + reorder (A1) (8, part of 3's budget if the logic is pure)
5. Custom bottom sheet opened by the labelled button and by tapping a part: spring, drag dismiss with threshold + velocity, backdrop, stagger (25)
6. Sheet content: random tip (no repeat), part image, animated bar chart (A4), gauge number (12)
7. Haptics wrapper with the moments table, dev pill toggle (8)
8. Healthy-state variant for the Corolla (A7) (part of 3)
9. README (stack, how to run, motion tokens, haptics table, what was cut), decision note, 45 s recording, transcript (15)
Total about 120 to 130 with discipline. If at minute 90 the sheet is not done, drop the chart to the bars-only version, drop the gauge number, drop images to one.

### Stretch (priority order, take from the top)
1. SVG car silhouette with 4 hotspots, tinted by state (+ press scale + haptic) (20) - this is where the "car" idea lives in 2D at one quarter of the risk
2. Cost forecast line (A6) (12)
3. Reorder previously bought part (A10) (10)
4. "Since last visit" (A9) (12)
5. First-run / picker as full screen (A8) (15)
6. Persist state (A19) (6)
7. Dark mode (C6/A15) (25)

### README "next steps" (write, do not build)
3D garage with per-part picking (and why not now: GL on emulator, mesh data, licensing), OBD/VIN import for real installed data, fitment API, notifications for due parts, per-country price/currency (9 markets), LLM assistant, shop checkout hand-off, A/B hooks mentioned in the offer (PostHog), Crashlytics.

### Honest alternative if you really want 3D
Treat it as an opt-in stretch behind a flag after the whole must-ship list is done, with one generic model and no per-part meshes, hotspots as an SVG overlay at fixed screen positions (not camera-projected), and a hard fallback to the 2D image if the GL context fails. Decide by clock: if you are not at "README done" at minute 100, 3D does not start. Realistically it will not start.

---

## 5. Preparing for the 30-minute live extension

Architecture that makes the following trivial, which are the things an interviewer will plausibly ask for:

| Likely request | What makes it a 5-minute change |
|---|---|
| "Add a new part (e.g. air filter)" | Catalogue is JSON; list, hero and chart are catalogue-driven; `appliesTo` rules filter per car. No view code touched. |
| "Add a 4th car" | Cars are JSON, hero/picker map over them. |
| "Add a filter or sort (urgent first / by price / by safety)" | Selector functions over `evaluate()` output in a `selectors.ts`; UI chip row calls one setter. Keep sorting out of components. |
| "Mark a part as done / replaced" | Reducer action `replacePart(carId, partId)` writes a new installed instance with now + current km; the same recompute path updates everything; `haptics.success`. Keep state in one `useReducer`/Context or a tiny store, not in components. |
| "Add a new state or change thresholds" | `STATE_THRESHOLDS` and `stateStyles: Record<WearState, {label, color, icon, haptic}>` in one file. Adding a state is one map entry plus a threshold. |
| "Dark mode" | All colours through `useTheme()` tokens from brand.md `lightColors`/`darkColors`; no hex in components. If this is true on day 1 the change is a toggle. |
| "Different currency/country" | Money through one `formatPrice(amount, locale)`; prices in catalogue with `currency`. |
| "Add a screen / navigation" | Use expo-router or a simple stack from the start with the home as a route, so adding a "Zamówienia" screen is a file. (If you go with no navigation lib, say why in the README.) |
| "Make the drawer swipeable between parts" | Sheet content takes a `partId` prop and is keyed by it; transitions are a layout animation. |
| "Persist" | A `storage.ts` boundary around AsyncStorage; reducer persists on change. |
| "Add a chart type" | Chart component takes `{label, value, state}[]`, not part objects. |
| "Explain your haptics" | Single `haptics.ts` with semantic names and the table in README. |

Also prepare, outside the code:
- `AGENTS.md`/`CLAUDE.md`-style notes in the repo: file map, "pure functions live in `domain/`, no RN imports there", token and motion rules. The agent in the live round will follow them; this is also a visible "AI workflow" artefact.
- A tests script (`npm test`) that runs in under 5 seconds, so you can ask the agent to add a test with each feature.
- Keep the dev server instructions to one line in README; the live session must start in under a minute.
- A short list of three features you are comfortable extending (mileage log, replace-part action, filter chips) so you can steer the interviewer toward them if asked "what would you add?".
- The decision note (3 to 5 sentences) should name the trade-off explicitly: "I chose 2D over 3D because ...; wear is computed from catalogue + installed instance; the install data would come from Autofixer's own order history." That sentence is what turns a toy into a product thought.

---

## 6. Ranked recommendations (short form)

1. Cut the 3D. Use a labelled hero CTA, a list, and optionally a 2D SVG car as stretch.
2. Add a live mileage control (A1) so "state depends on data" is demonstrable in the recording with a spring reorder.
3. Source installed data from order history (`source: 'order'`) and say so; it is the only argument for why this app belongs to Autofixer.
4. Make the drawer satisfy the brief literally: explicit button, no-repeat random tip, real image, real bar chart driven by the wear function.
5. Make haptics visible: one wrapper, moment table in README, a designed "haptics" pill toggle for the recording, plus a device clip if available.
6. Ship pure-function tests (cheap, rare, strong signal) and keep `domain/` free of React Native imports to make the live extension easy.
