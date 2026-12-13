# Loader pass

What the user sees (captured on emulator-5560, files in ~/agent-trash/autofixer-build/loader-*):
- Expo Go: its own white screen "Autofixer" with a "Downloading N%" bar for ~5 s on a cold start. Expo Go ignores our native splash (see splash.md). Out of our control, not worked around. Only a dev or standalone build shows our splash.
- Our app-start Loader (font gate in `app/_layout.tsx`): lasts well under a second; before, it was a bare meter on white and the dashboard cut in hard.
- 3D view: a grey frame with a bare meter, no caption, shown immediately, then a hard cut to the car. `pl.inspect.loading` existed but was unused.

Changes (one shared `Loader`, three options):
- `wordmark`: the splash-icon wordmark (same asset and 220 width as the native splash, centred) with the meter below, so the splash hands off to the in-app loader without a jump; the dashboard fades in over `draw.handoffMs`.
- `delayMs` + `label`: the 3D frame shows the loader only after `draw.loaderDelayMs` (400 ms) with "Ładowanie modelu…"; a faster load shows nothing.
- Fade in and out (`draw.loaderFadeMs`); no entering/exiting under reduced motion (static half-full meter as before).
- The 3D overlay no longer wraps the Loader in an absolute View; the Loader fills the frame itself, so the frame size never changes.

Not done: a car silhouette in the 3D placeholder (the frame already keeps its size; the silhouette would be a new asset). The 3D files were only touched at the Loader call.
No new unit test: the change is presentation and timing with no domain logic.
