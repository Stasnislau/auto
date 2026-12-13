# Splash and icon

Mark: "Autofixer" in Montserrat Bold, navy #1B2431, the "f" in brand orange #EA580C. Icon and adaptive icon use the monogram "Af" in the same colours. Glyph outlines come from node_modules/@expo-google-fonts/montserrat/700Bold (fontTools), rendered with rsvg-convert.

Files in assets/images: icon.svg/png (1024, white), adaptive-icon.svg/png (transparent foreground, glyphs inside the central 66%), splash-icon.svg/png (1024x320 wordmark, transparent).

app.json: `icon`, `android.adaptiveIcon` (white background), `expo-splash-screen` plugin (image, imageWidth 220, resizeMode contain, backgroundColor #FFFFFF).

app/_layout.tsx: native splash held with preventAutoHideAsync until fonts load, then hideAsync; `SplashScreen.setOptions({ duration: 300, fade: true })` (fade is iOS-only per the package types; Android uses its default exit).

Expo Go: it shows its own launch screen (project name in system font on white) and does not apply the app's splash/icon config. Only a dev build or standalone build shows the branded splash. Not worked around. Needs `npx expo prebuild` / dev build to check.
