# Drawer / sheet debug, 2026-12-13 20:27-20:32, emulator-5556

Symptom: tap on "Open sheet" / "Open drawer" at /dev-sheet showed nothing 2 s later.

Result: NOT reproduced. No code change made.
- /dev-sheet "Open sheet": bottom sheet visible 1 s after tap (dbg-1-sheet.png), closes via X (dbg-2-closed.png).
- /dev-sheet "Open drawer": left drawer visible 1 s after tap (dbg-3b-drawer.png), swipe-left closes it (dbg-4-swipeclose.png).
- Dashboard: gear opens settings drawer (dbg-14-settings.png), part drawer opens from "Dobierz czesc" (dbg-12b-part.png), swipe-left closes both (dbg-13, dbg-15).
- logcat: no ReactNativeJS errors, no reanimated/worklet errors (only the Expo Go splash warning and a web-only Reanimated "Dependencies" warning).

Why the earlier check likely saw nothing:
- Other builders reload/open routes on 5556 (logcat shows several "Running main" I did not issue mid-run), and the persisted garage data on the device changes between launches (dashboard layout shifted: button at y=1195 vs 1300), so coordinate taps and delays are racy.
- `exp://10.0.2.2:4530` without `/--/` resolved to the stale route autofixer:///chat ("Unmatched Route") once; use `/--/`.
