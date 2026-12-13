# QA run, emulator-5560, 20:35-20:44 (stopped early: agent context limit; scenarios 2-6 NOT run)

Screenshots: ~/agent-trash/autofixer-test/<nn>-*.png. Helper scripts there (s.sh, t.sh, tw.sh, ui.sh, clr.sh, ty.sh).
docs/build/qa-run.md NOT created: checker-guard allows writes only under ~/agent-trash, /tmp. This file replaces it.

## Environment notes
- Expo Go "Tools" floating button sits on top of the app gear (top right), swallows taps. Fixed by dragging it away (adb swipe 970 110 -> 540 2000). Dev-tool artefact, not an app bug.
- Builders edit files continuously (find -mmin -4 listed app/dev-kit.tsx, src/domain/wear.ts, chat.ts, wearHorizon.ts, theme, copy/pl.ts, WearBars, WearGauge...). Fast Refresh remounts the dashboard: twice the open drawer/dropdown vanished by itself and the dashboard replayed its entrance animation (screens 14, 17, 18a). Treat as mid-edit noise.
- First launch showed Expo Go "Failed to download remote update"; second launch worked.
- Emulator IME: input text can double letters ("octocta"); stylus-handwriting toolbar overlays the left edge (screens 21-24).

## Done (scenario 1 partly, scenario 6 partly)
Octavia (218 400 km): header "Skoda Octavia / 2.0 TDI", "Wymaga pilnej uwagi", counts 2 pilne / 2 wkrótce / 7 w porządku (=11 parts), next-action card Klocki hamulcowe przód 141% "Po terminie o 16 400 km", list order Klocki przód (Pilne), Filtr kabinowy (Do wymiany, 11 600 over), Tarcze przód (9 600 left). Sprawdź swoje auto list shows same 11 in same order (screens 02, 03). 3D tab opens, focuses selected part (screen 09b).
Dropdown (screens 15c, 19b, 22, 23, 24, 21): 3 cars Octavia 218 400 / Golf 1.4 TSI 142 300 / C-HR 1.8 Hybrid 52 300, search on, "octa" -> Octavia, "golf" -> Golf, "c-hr" -> C-HR, no match ("octocta") -> "Brak pasujących aut". All OK.
Part drawer (Rozrząd, screens 04b, 06): title, state OK, 64% ring, fit badge, "Zamówione w Autofixer, 05.10.2023", price 400-1300 zl, tip card with image, chart, buy button. Tip DIFFERED on reopen (screen 05 vs 06). Data matches the list (64%).

## Findings so far
1. (cosmetic, 70) Dropdown panel is anchored over the field: it covers the lower half of the selected field (name visible, "2.0 TDI · 218 400 km" cut). Screens 15c, 19b, 22.
2. (cosmetic, 80) Body type segmented control truncates "Hatchb..." (drawer form, screens 13b, 15a).
3. (possible bug, 50) Part drawer chart "Zużycie w najbliższych 5 000 km": all 6 bars identical flat grey, no wear colouring, legend "— wymiana" line; for Rozrząd (22 months left) maybe legitimately empty, not checked on a part that crosses its limit. Screens 05, 06. Check with Klocki przód.
4. (cosmetic, 40) Octavia body type preselected "Sedan" (screen 13b); whether the 3D model is a sedan not checked.
5. (info, 60) Drawer first screenshot after open showed the edit form scrolled down to the part cards (screen 11) and the part drawer title clipped to "pompą wody" (screen 04b) -- both were mid-animation frames; a screenshot ~4 s later was correct. Possible slow-layout flash, not reproduced as a stable defect.
6. (cosmetic, 50) Dashboard "Wszystkie części" link and "Sprawdź swoje auto" subtitle differ between frames (grey vs orange, subtitle missing in screens 14/17/18a): entrance animation replay after refresh; not a stable defect.

## Not run (needs a fresh tester)
Scenario 1 actually switching to Golf / C-HR and checking header, counts, next-action card, parts list, chat numbers.
Scenario 2 edit car (mileage +20 000 and down below a part install km, engine label, first registration valid/future/malformed, body type and 3D model). The edit form fields seen: Nazwa auta (opcjonalnie), Przebieg (km), Pierwsza rejestracja (DD.MM.RRRR), Silnik, Nadwozie (Hatchback/Sedan/SUV), then per-part cards with "Data montażu (DD.MM.RRRR)", "Przebieg przy montażu (km)", "Wymieniona dziś" (Filtr paliwa 16.05.2024/168000, Opony 12.04.2025/188000, first card 22.06.2021/138000).
Scenario 3, 4, 5 and the remaining part of 6 (random tip checked: OK; image: OK; chart: see finding 3).

## State at stop
Emulator 5560: drawer open, dropdown open with search text "c-hr" showing Toyota C-HR row (tap ~ (400,730) selects it). Nothing was edited or saved. I selected nothing.
# QA run 2, emulator-5560, started 20:45, hard stop 21:12
## Step 1 (switch cars) PASS
- Golf (p2-01e,f): header "Volkswagen Golf / 1.4 TSI", "Wymaga uwagi", 0 pilne/3 wkrotce/8 w porzadku (=11), hero "Zestaw rozrzadu z pompa wody" 92% "Zostalo ok. 6 mies.", top parts Rozrzad, Plyn hamulcowy, Swiece (10 700 km). All differ from Octavia.
- C-HR (p2-01g): "Toyota C-HR / 1.8 Hybrid", "Auto w dobrej formie", 0/0/11, hero 65% "Najblizej wymiany: Klocki przod, za ok. 27 700 km", top: Klocki 65% (27 700 km), Opony 55% (18 200 km), Plyn hamulcowy 45% (13 mies).
- Note (cosmetic, 40): hero names part "Zestaw rozrzadu z pompa wody" while the list row says "Rozrzad" (same part, two names).
- Golf has no custom name set (name field empty).

## Step 2 (in progress, 20:5x): mileage edit on C-HR. Typed 72300 in Przebieg; closing drawer without further action left mileage at 52 300 (p2-03f). No Zapisz button seen in form top; commit trigger unknown. Coordinator: drawers being rebuilt, add-car last.
- Correction: form has Zapisz/Anuluj at the very bottom of the drawer (p2-03i); edits are not autosaved (by design). Earlier 'lost edit' is not a bug.

## Step 2a: +20 000 km on C-HR (52 300 -> 72 300), Zapisz: PASS so far
- Dashboard after save (p2-03j): 4 pilne/2 wkrotce/5 ok (=11), hero Opony 105% 'Po terminie o 1 800 km' (was 55%/18 200 left: 30500 install, 72300-30500=41800 -> consistent).
- 'Sprawdz swoje auto' list (p2-04b): Klocki 65->90% (27 700 -> 7 700 km left), Tarcze 67 700->47 700, Amortyzatory 47 700->27 700, Filtr kabinowy 175% etc. All deltas = exactly 20 000. Counts match list.
- Part drawer Klocki (p2-05a): 90%, 'wymiana za ~7 700 km', chart now shows 90% teraz -> 103% (data flows; earlier flat-chart was for Rozrzad). Matches.
- Chat + validation + wymieniona dzis: pending.

## Step 5 chat (C-HR) PASS: history shows 105%/1 800 km and 175%/11 300 km = dashboard after edit; send 'Test wiadomosc' -> auto-reply 'Dziekujemy! Odpowiedzi doradcy pojawia sie wkrotce.' (p2-06b). Cosmetic (40): seeded messages timestamped 09:02-09:17 while device clock 20:50 (future times); chat says 'Olej silnikowy i filtr oleju' vs list 'Olej i filtr oleju'. Per-car history check pending.
- Persistence: after Expo Go deep-link relaunch C-HR still 105%/4 pilne (saved edit persisted).

## Step 2b mileage below last replacement PASS: mileage 40000 (last installs 49000/52000), Zapisz -> save rejected, error shown under Wycieraczki 'Przebieg przy montazu' 'Nie moze byc wyzszy niz przebieg auta' (p2-08a). Cosmetic (45): the message appears on the part field far down the form (drawer auto-scrolled to it), mileage field itself has no hint; message wording is about the part field. Also the first-found failing field is Wycieraczki (fresh 24.11.2026 date).

## Step 3 'Wymieniona dzis' on Opony (C-HR) PASS: date set to 13.12.2026, mileage 72300, saved. Dashboard: 3 pilne/2 wkrotce/6 ok, hero now Olej (175%), Opony gone from urgent. Sprawdz list: 'Opony, Nowa, zuzycie 0%' (p2-09c). Part drawer: Nowa, 0%, 'Wymienione 13.12.2026, wpis reczny', 'wymiana za ~40 000 km' (p2-09d). Naming (cosmetic 40): hero/drawer/chat use long names ('Olej silnikowy i filtr oleju', 'Klocki hamulcowe przod', 'Zestaw rozrzadu z pompa wody'), list rows use short ones.

## FINDING A (real bug, conf 75): chat messages the user sends (and the auto reply) are NOT kept. Sent 'Persist%test' -> reply shown (20:55); left chat (Wroc) and reopened chat -> only the seeded 09:xx script remains (p2-10c). Same after app reload (earlier 'Test wiadomosc' gone). Car edits DO persist, chat does not. Maybe by design (in-memory), but user loses own messages on back-navigation.
## Chat after edit (C-HR) PASS: scripted answers recompute live: after Opony became Nowa the chat says Olej 175%/11 300 km, next 'Filtr powietrza 111%, 3 300 km' (= dashboard).
- Cosmetic/semantic (40): C-HR after edits shows '3 pilne' (Olej, Filtr powietrza, Filtr kabinowy, all 'Do wymiany') but headline is 'Wymaga uwagi' (not 'pilnej'), while Octavia with 2 pilne says 'Wymaga pilnej uwagi' (p2-11a). Headline seems driven by a safety-level 'Pilne' part, counter by 'Do wymiany' too.

## Run 2 summary (from the tester's final report)

Passed: car switching (Golf, C-HR) updates header, counts, hero and top parts; C-HR mileage +20 000 moves every km-left value by exactly 20 000 across the dashboard, parts list, part drawer and chat; a mileage below an installed part's mileage is rejected and nothing is saved; "Wymieniona dziś" on Opony shows Nowa / 0% everywhere and the counts drop; the chat auto-reply arrives.

Findings:
- A. Chat messages the user sends are not kept after leaving the chat (in-memory by design; noted in the README).
- B. Old car dropdown rendered only one row. Replaced by the car list since.
- C. The first count was labelled "pilne" but counted "Do wymiany" parts too, so "3 pilne" could appear under "Wymaga uwagi". Label changed to "do wymiany".
- D. A part has a long name (hero, drawer, chat) and a short name (list rows).
- E. Seeded chat times (09:02–09:17) are fixed demo times.
- F. The mileage-too-low error shows under the conflicting part's field, not under the car mileage field.
- G. One tap opened the Autofixer site in Chrome, probably "Dobierz część".

Not run: body-type change with the 3D model, adding a car with bad inputs, per-car chat comparison.
