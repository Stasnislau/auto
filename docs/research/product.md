# Autofixer: product research for the home-screen take-home

Compiled 2026-12-13. Sources are public pages fetched via GET only. "Assumption" marks inference. Note: some pages were summarised by a fetch tool, so exact quotes are worth re-checking before you cite them in the submission.

## 1. What Autofixer is and the "AI product for drivers"

- Autofixer is a car-parts marketplace in Poland that sells across Europe. Expected ~EUR 52M revenue in 2026, ~1M orders a year, positive EBITDA from mid-2026, EUR 3M funding planned for expansion and "new AI products for drivers". Source: job offer https://justjoin.it/job-offer/autofixer-com-sp-z-o-o--fullstack-software-engineer-ai-native--warszawa-net
- The new product's mission is "dać kierowcy niezależność" (give the driver independence). The role builds "mobile app, backend, data, AI layer" and "LLM-based agent workflows that answer real users' questions accurately". Same source.
- Business model: asset-light. No own stock; aggregates distributor offers and buys a part only after the customer orders. Sells via Allegro, Amazon and its own shops. Founders earlier built fashion e-commerce (Renee, born2be). Source: https://xyz.pl/autofixer-ma-3-mln-euro-na-rozwoj-chcemy-byc-na-wszystkich-najwazniejszych-rynkach-w-europie/
- Scale and markets (same xyz.pl article): 840k orders in first 10 months, 180M PLN revenue in 10 months (target 230M PLN), 9 countries active, tenth planned, "all major European markets by end of 2027". Sister shops: DE, ES, FR, IT, SE, PT, RO, CZ per https://pl.autofixer.com/
- The driver-facing app (xyz.pl article): listed among use of funds; "intended to support drivers in using their cars", meant to keep the customer relationship active between purchases, "customer assistant" function mentioned. The article gives no feature detail. CEO Szymon Jezierski: "Chcemy, żeby wraz ze skalą sprzedaży rosła też wygoda zakupów dla kierowców".
- AI today (xyz.pl): "Autofixer łączy dane o pojazdach z katalogami części, ofertami dostawców i historią wcześniejszych dopasowań"; VIN lookup; cleaning of part numbers and descriptions.
- Another job post describes the company as a platform connecting distributors with "kierowców i mechaników" (drivers and mechanics). Source: search snippet for https://justjoin.it/job-offer/autofixer-com-sp-z-o-o--regular-net-developer-warszawa-net (not fetched in full).
- Registered office in Łuków per business databases (https://www.cbinsights.com/company/autofixercom was 403; per search result, unverified). Offer says Warsaw, Puławska 145.
- Who is the user: private car owner who buys parts (DIY or via a mechanic). Source for this: the shop is B2C passenger-car parts, with a free fitment check "Darmowe sprawdzenie dopasowania części do Twojego samochodu" (https://pl.autofixer.com/). Fleet or ride-hailing drivers are not mentioned anywhere. Assumption: private owner, Poland first.
- No public Autofixer mobile app found on Google Play or the App Store (search 2026-12-13). pl.autofixer.com mentions no app. The app is therefore unreleased/new (assumption).
- Hiring hints about the product (job offer): "Mobile app telemetry (Crashlytics)", "product analytics (PostHog), experiments", "LLM agents: prompts, tool use, evaluations", "e-commerce/marketplace experience". Stack: Expo/React Native, TypeScript, .NET, Postgres, GCP.

## 2. Driver problems they target, ranked by how often the company talks about them

Public evidence is thin; ranking is by frequency across sources, plus assumption.

1. Finding the right part for MY car (fitment). Strongest signal everywhere: vehicle selector "Zacznij od wyboru auta!", "Dobierz część", free fitment check, VIN catalog ("nie musisz znać jej nazwy"), AI matching of vehicle data to catalogs. Source: https://pl.autofixer.com/ and xyz.pl article.
2. Not being dependent on others / understanding the problem: "dać kierowcy niezależność", "Naprawisz auto bez stresu", "LLM agents answering real users' questions". Sources: job offer, pl.autofixer.com.
3. Trust and price/speed of purchase: 2-year warranty, 14-day returns, only new sealed products, 4.8/5, 2M+ orders, delivery from 16.00 zl (DPD, InPost). Source: https://pl.autofixer.com/
4. Everyday DIY troubleshooting: blog covers oil consumption/pressure, foggy headlights, horn not working, steering lock, fuel gauge, cracked windshield. Source: https://pl.autofixer.com/blog (no warning-light, przegląd or oil-change articles seen on the first page).
5. Staying engaged between purchases (maintenance rhythm, reminders) - stated as the app's purpose in xyz.pl article. Specifics are assumption.
6. Not found anywhere: repair quote fairness, mechanic marketplace, service history. Do not over-index on them. They are natural extensions (assumption) but not Autofixer's stated focus; the company sells parts, not labour.

## 3. Vocabulary and tone

- UI is Polish-first (pl.autofixer.com). Job offer asks for Polish and English B2; I would write the UI in Polish with English code. Offer is in Polish/English mix.
- Verbatim terms from https://pl.autofixer.com/: Zacznij od wyboru auta!; Dobierz część; Szukaj; Koszyk; Ulubione; Status zamówienia; NOWOŚĆ · DOSTĘP PREMIUM; Pokaż, której części szukasz; Zaufaj naszemu doświadczeniu; Naprawisz auto bez stresu; Masz 14 dni na zwrot bez zbędnych pytań; 2 lata gwarancji; Darmowe sprawdzenie dopasowania; Tania dostawa od 16,00 zł.
- Category names: Hamulce, Zawieszenie, Filtry, Sprzęgła, Rozrządy, Chłodzenie, Oleje, Klimatyzacja, Tłumiki, Amortyzatory, Elektryka, Silniki i osprzęt, Układ wydechowy, Karoseria.
- Brands shown: TRW, ATE, Bosch, Valeo, Brembo, Castrol, Mann Filter, SKF, INA.
- Tone: friendly, reassuring, plain, "ty" form, no jargon, "bez stresu", "bez zbędnych pytań". Short imperative CTAs.
- Payments (relevant to realism): BLIK, Przelewy24, PayPo, pobranie. Same source.
- Polish driver vocabulary that is safe (assumption, standard in Poland): przegląd techniczny, OC/AC, wymiana oleju, rozrząd, klocki hamulcowe, kontrolka, tablica rejestracyjna, przebieg, warsztat.

## 4. Competitors and analogues

(Home-screen details are mostly not described in public text; I note only what sources say. Descriptions of layouts are marked assumption where I extrapolate.)

- AUTODOC app (global parts retailer): search by part name/model/part number, category list, a car icon under the search bar saves your vehicle and hides non-fitting parts, works without account, chat/phone support. https://www.telepolis.pl/wiadomosci/aplikacja-mobilna-autodoc-czesci-samochodowe-pod-twoja-reka . This is the closest direct competitor; home = search + car + categories (commerce-first).
- mObywatel "Moje pojazdy"/mPojazd (government): shows vehicle data, przegląd and OC status, with a reminder 30 days before expiry. Needs Profil Zaufany or e-dowód. https://www.gov.pl/web/mobywatel-w-aplikacji/mpojazd , https://mubi.pl/poradniki/aplikacja-mpojazd/ . Sets the Polish norm: card per car with deadline status.
- Yanosik (navigation/alerts): dashboard has an "OC/AC" tab to compare and buy insurance; "Garaż" tab holds vignettes and motorway passes. https://www.telepolis.pl/tech/aplikacje/yanosik-w-nowej-wersji-aplikacji-mozna-porownac-i-kupic-oc-ac
- Drivvo, MyCar, Fuelio (logbooks): fuel, expenses, service reminders, insurance costs; Drivvo links to OBD2; Car Scanner reads OBD2 fault codes and engine data. https://www.link4.pl/blog/aplikacje-dla-kierowcow-przeglad-17-najlepszych-propozycji-ktore-warto-pobrac
- AutoFix (US, App Store): VIN scan, OBD code lookup with AI guidance, service log/timeline, cost tracking by category, reminders by mileage/time, document vault, multi-vehicle. https://apps.apple.com/us/app/autofix/id6745460027
- FIXR (AI Mechanic, App Store): AI assistant, record engine sound or upload photo, vehicle profiles with history; paid weekly/yearly. https://apps.apple.com/us/app/id6753730348
- Sparq (US startup): OBD dongle, AI says what's wrong, estimates repair cost and next steps; iOS only. https://supercarblondie.com/why-ai-companies-and-ai-startups-focus-on-gas-cars/
- AP CAT (Auto Partner, B2B catalog, ~300k refs, barcode scan) and AutopartFindr (local part suppliers). Search result list: https://apps.apple.com/pl/app/ap-cat/id1513529588 , https://apps.apple.com/pl/app/autopartfindr/id6470684508
- Pattern across all (assumption, from the feature lists): a "my car" object is the root; the home is either commerce (search) or logbook (deadlines + costs). Nobody combines "car health state -> what part/action solves it -> buy". That is the gap Autofixer, with a parts catalog and fitment data, can own.

## 5. Home-screen concepts

Shared assumption: Polish copy; one active car selected (multi-car switcher in header); all data local JSON.

### Concept A - "Stan auta" (car health hero)
- Main thing: one large status card for the car: "Wszystko w porządku" / "Do zrobienia: 2" / "Pilne: klocki z przodu". A ring or gauge for overall health, driven by mileage and dates.
- Supporting: list "Do zrobienia" (przegląd za 12 dni, wymiana oleju za 800 km), each row with a "Dobierz część" action; a "Zapytaj Autofixera" AI input; last orders.
- Data: `cars[]` (VIN, plate, make/model/engine, mileage), `maintenanceItems[]` (type, intervalKm, intervalMonths, lastDoneAt, lastDoneKm), `issues[]` (code/symptom, severity), `parts[]` (fitment, price, brand, deliveryDays), `orders[]`.
- State logic: healthy (no items due) vs due-soon (<30 days / <1000 km) vs overdue vs open issue (red hero, primary CTA changes to "Zobacz części do naprawy"). Hero colour, copy, haptic on open all depend on state.
- Drawer: car details - VIN, plate, mileage edit, przegląd/OC dates, documents, garage switcher.

### Concept B - "Zapytaj o auto" (AI-first assistant)
- Main thing: a chat/prompt surface: "Co się dzieje z Twoim autem?" with quick chips (kontrolka świeci, dziwny dźwięk, hałas przy hamowaniu), plus the selected car shown in a pill.
- Supporting: recent conversations, suggested parts from the last answer, "Naprawisz auto bez stresu" tips.
- Data: `cars[]`, `conversations[]` (canned LLM-style replies with `suggestedParts`), `faq[]`.
- State logic: no car -> add car prompt; car + no history -> chips; open diagnosis -> resume card with steps. Weak, because without a backend the "AI" is canned and graders can see it.
- Drawer: chat history or "what I can do" capabilities.

### Concept C - "Następny krok" (one next best action)
- Main thing: a single recommendation card for the car ("Za 1 200 km wymiana oleju i filtrów - sprawdzone części pasują do Twojego auta - od 129 zł"), with progress bar to due date.
- Supporting: horizontal strip of other upcoming items, parts matched to your car with "pasuje" badges, order tracking ("Status zamówienia"), costs chart (spending per month).
- Data: same as A, plus `kits[]` (bundle per service), `spending[]`.
- State logic: next action chosen as the most urgent of issue > overdue > due soon > seasonal tip > "Wszystko gra" with a calm empty state; order in transit replaces hero with a tracking card.
- Drawer: cost summary chart (chart element requirement) with random tip text, car image, and haptics.

### Recommendation
Build A with C's "next best action" as its primary CTA. It is the only direction that rests on all Autofixer's visible assets: fitment data ("pasuje do Twojego auta"), the "Naprawisz auto bez stresu" promise, and the stated goal of keeping drivers engaged between purchases (xyz.pl). It also gives the most state variety (healthy / due soon / overdue / open issue) for the "state depends on data" criterion, and a hero card that animates well (ring fill, colour shift, haptic per state). B alone looks like a ChatGPT wrapper and cannot be demonstrated honestly with no backend; keep only a small "Zapytaj" entry point as the AI hook. Put a spending/health chart in the drawer so the required chart element appears naturally. Copy should be Polish, short, "ty" form, using their vocabulary ("Dobierz część", "pasuje do Twojego auta", "bez stresu").

## Gaps / caveats
- The actual app is not public; every product claim above about the app beyond "supports drivers, keeps relationship active between purchases, AI assistant, independence" is assumption.
- Competitor home-screen layouts were not published as text; only features were.
- Sources via summarising fetch tool; CB Insights returned 403; no founder interview found.
