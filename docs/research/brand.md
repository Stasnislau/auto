# Autofixer brand system for the driver app

Source: public web only. Raw downloads: `/Users/stanislauryzhkou/agent-trash/autofixer-brand/` (`home.html`, `d22084b7b1786d21.css`, `be5b6284e63dc0e8.css`, `logo_light.svg`, `logo_dark.svg`, `play.html`, `itunes.json`). Fetched 2026-12-13 with `curl -sL` GET only.

Labels: **Evidence** = read from their files (file and selector given). **Assumption** = my inference; check before relying on it.

Note on scope: autofixer.com is a parts e-commerce site (Next.js + Tailwind with prefix `tw-`), not a driver app. No Autofixer app was found in the App Store search (`itunes.json`: the hits are unrelated publishers) or in the Google Play search page. So the app palette is derived from the web brand.

## 1. Evidence

### 1.1 Meta and logo

| Item | Value | Source |
|---|---|---|
| theme-color | `#1b2431` | `home.html`, `<meta name="theme-color">` |
| og:image / touch icon | `pl.autofixer.com/apple-touch-icon.png` (180x180) | `home.html` `<link rel="apple-touch-icon">` |
| Logo on dark bg (white text) | wordmark fill `white`, accent mark `#F16813` | `logo/light.svg` (inference: "light" = for dark backgrounds; assumption) |
| Logo on light bg | wordmark fill `black`, accent mark `#F08437` | `logo/dark.svg` |
| Homepage logo | `#fff` only | `assets/images/homepage/logo.svg` |
| Payment widget button | `background:#f16813` | `d22084b7b1786d21.css` `.adyen-checkout__button` (third-party override, still brand-set) |

The logo accent orange (`#F16813`/`#F08437`) is slightly different from the UI orange (`#EA580C`). UI primary is the one to use in the app.

### 1.2 Color tokens (Tailwind theme, prefix `tw-`)

All from `d22084b7b1786d21.css`, utility classes generated from their theme config.

| Token | Value | Selector evidence |
|---|---|---|
| primary | `#EA580C` (234,88,12) | `.tw-bg-primary`, `.tw-text-primary`, `.tw-border-primary`, `.tw-fill-primary` |
| primary-light | `#FFF4EB` | `.tw-bg-primary-light`; also hard-coded `tw-bg-[#FFF4EB]` x12 in `home.html` (icon tiles) |
| primary-border | `#FED7AA` (254,215,170) | `.tw-border-primary-border`, `.tw-bg-primary-border` |
| secondary (navy) | `#1B2431` | `.tw-bg-secondary`, `.tw-text-secondary` |
| secondary-dark | `#151F31` | `.tw-text-secondary-dark` |
| secondary-light | `#CDD7DE` | `.tw-text-secondary-light` |
| grey-50 | `#FAFAFA` | `.tw-bg-grey-50` |
| grey-100 | `#F2F2F4` | `.tw-bg-grey-100` |
| grey-200 | `#E4E4E8` | `.tw-bg-grey-200`, `.tw-border-grey-200` (cards, dividers) |
| grey-300 | `#C9C9D1` | `.tw-bg-grey-300` |
| grey-400 | `#AEAFBA` | `.tw-border-grey-400` |
| grey-500 | `#9394A3` | `.tw-text-grey-500` |
| grey-600 | `#78798C` | `.tw-text-grey-600` |
| grey-700 | `#5D5E75` | `.tw-text-grey-700` |
| grey-800 | `#42445E` | `.tw-text-grey-800` |
| grey-900 | `#272947` | `.tw-text-grey-900` |
| success | `#34A853` | `.tw-bg-success`, `.tw-border-success` |
| success-light | `#D0EBD7` | `.tw-bg-success-light` |
| success-dark | `#065F46` | `.tw-text-success-dark` |
| error | `#EA4335` | `.tw-bg-error`, `.tw-text-error` |
| error-light | `#FFD3D3` | `.tw-bg-error-light` |
| info | `#227093` | `.tw-bg-info`, `.tw-text-info` |
| ad-hoc text | `#304156`, `#8290A0`, `#B94700`, `#B34D0E` | `home.html` `tw-text-[#...]` (banner and small labels) |
| ad-hoc banner | bg `#FFF7EF`, border `#FFD4B3` | `home.html` promo strip `tw-bg-[#fff7ef] tw-border-[#ffd4b3] tw-rounded-[9px]` |
| ring/focus | `rgba(234,88,12,...)` | `--tw-ring-color` |

Not found in their CSS: a dedicated **warning** color. Warning in section 3 is an assumption.

Page background is white (`tw-bg-white`); body text on the homepage is black or secondary navy (`<h1 class="tw-text-h3 tw-text-black tw-font-bold">`).

### 1.3 Typography

- Family: **Montserrat** only, loaded via `next/font/google`. `be5b6284e63dc0e8.css`: `@font-face{font-family:Montserrat; font-weight:400|600|700; font-display:swap; ...woff2}` with Cyrillic, Vietnamese, Latin-ext and Latin subsets, plus a metric-matched `Montserrat Fallback` (Arial). Stack: `"Montserrat","Montserrat Fallback"`; `--font-family` variable used in `d22084b7b1786d21.css`.
- Weights actually loaded: 400, 600, 700. Weight use in `home.html`: `font-bold` x81, `font-medium` x3. So the UI is overwhelmingly **bold**, with a regular body.
- Type scale from `d22084b7b1786d21.css`:

| Class | Size / line height | Weight |
|---|---|---|
| `.tw-text-h1` | 36 / 44 | 700 |
| `.tw-text-h2` | 30 / 36 | 700 |
| `.tw-text-h3` | 25 / 32 | 500 |
| `.tw-text-h4` | 21 / 28 | 500 |
| `.tw-text-h5` | 18 / 24 | 700 |
| `.tw-text-h6` | 16 / 20 | 700 |
| `.tw-text-body` | 16 / 20 | 400 |
| `.tw-text-small` | 12 / 16 | 400 |
| `.tw-text-xsmall` | 9 / 12 | 400 |

### 1.4 Shape, shadow, components

- Radii (Tailwind scale remapped, 1 unit = 8px): `tw-rounded-0.5`=4, `0.75`=6, `1`=8, `1.5`=12, `2`=16, `3`=24, `full`. Usage counts in `home.html`: `rounded-0.5` x63, `rounded-0.75` x25, `rounded-0.25` (2px) x24, `rounded-2` (16) x20, `rounded-1` (8) x10, `rounded-full` x8, `rounded-1.5` (12) x8. Ad-hoc `rounded-[9px]` for the promo strip.
- Primary button (from `home.html`): `tw-bg-primary tw-text-white tw-rounded-0.75 (6px) tw-p-2 tw-text-body`, hover `tw-opacity-75`, transition 200ms. Flat, no shadow, no gradient.
- Icon tile: `tw-w-8 tw-h-8 tw-bg-[#FFF4EB] tw-rounded-2 text-primary`, on hover `bg-primary text-white`. Category icons are SVG line icons (`assets/images/categoriesMenu/1..9.svg`).
- Cart badge: `tw-rounded-full tw-bg-primary tw-text-white tw-font-bold tw-text-small`.
- Cards: `tw-border tw-border-grey-200` + `tw-shadow-sm` (x32). Borders are used more than shadows.
- Selected/active accent: `box-shadow: inset 3px 0 #ff660b` (left bar), `0 0 0 2px #ffa666` (focus).
- Shadows in CSS (typical): `0 1px 2px rgba(0,0,0,.05)`, `0 4px 6px -1px rgba(0,0,0,.1)`, `0 8px 24px rgba(24,48,67,.16)`, `0 16px 65px rgba(20,35,56,.24)`, `0 -10px 20px -10px rgba(0,0,0,.1)` (upward shadow, fits a bottom sheet), orange glow `0 3px 18px rgba(234,88,12,.09)`.

## 2. Fonts

| Family | Weights on site | Use in app | Package |
|---|---|---|---|
| Montserrat | 400, 600, 700 | Everything | `@expo-google-fonts/montserrat` (exists, confirmed in Context7 `/expo/google-fonts`) |

Licence: Montserrat is SIL Open Font License 1.1, free to bundle in an app, no attribution UI required (keep the licence file if you ship the TTFs yourself; the npm package already includes it). Assumption: licence read from general knowledge, not re-fetched.

No fallback font is needed; Montserrat is available as a package, so the exact brand font is usable.

Loading API (Context7: `/expo/google-fonts` README and Expo docs `develop/user-interface/fonts`, v59 `sdk/font`):

```sh
npx expo install @expo-google-fonts/montserrat expo-font expo-splash-screen
```

Two supported ways:

1. Runtime `useFonts` (works in Expo Go and web; per-style subpath imports so only used weights are bundled; the key you pass is the `fontFamily` string):

```tsx
import { useFonts } from 'expo-font';
import { Montserrat_400Regular } from '@expo-google-fonts/montserrat/400Regular';
import { Montserrat_500Medium } from '@expo-google-fonts/montserrat/500Medium';
import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat/600SemiBold';
import { Montserrat_700Bold } from '@expo-google-fonts/montserrat/700Bold';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });
  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);
  if (!loaded && !error) return null;
  // ...render app
}
```

2. `expo-font` config plugin (dev build or EAS only, not Expo Go; font ready at launch). Path form: `"fonts": ["node_modules/@expo-google-fonts/montserrat/700Bold/Montserrat_700Bold.ttf"]`; per Context7, the `fontFamily` value differs per platform with this option, so prefer option 1 for a take-home that reviewers open in Expo Go.

Important RN rule: do not combine `fontWeight` with these families; set `fontFamily` to the exact weight key (`Montserrat_700Bold`), otherwise Android falls back to the system font. Package-root imports pull every style into the bundle; import per subpath as above.

Numerals: Montserrat's default figures are proportional. For live numbers (speed, mileage) add `fontVariant: ['tabular-nums']` so digits don't jitter. Assumption: tabular figures supported in the Google Montserrat build; verify visually.

## 3. Token proposal

Light theme mirrors the site (white, navy text, orange). Dark theme is an **assumption**: the site has no dark mode, but `theme-color #1b2431`, `secondary-dark #151F31` and the white-text logo variant show navy is a first-class brand surface, so a navy dark theme stays on-brand and suits in-car use. Dark surface steps (`#232E40`, `#2C394D`) are my interpolations (assumption).

```ts
// theme/colors.ts
export const palette = {
  orange: {
    50:  '#FFF4EB', // primary-light (evidence)
    100: '#FFD4B3', // promo border (evidence, ad-hoc)
    200: '#FED7AA', // primary-border (evidence)
    400: '#FF8A3D', // assumption: brighter orange for dark UI
    500: '#EA580C', // primary (evidence)
    600: '#C2410C', // assumption: pressed / text-on-light
  },
  navy: {
    900: '#151F31', // secondary-dark (evidence)
    800: '#1B2431', // secondary / theme-color (evidence)
    700: '#232E40', // assumption
    600: '#2C394D', // assumption
    300: '#CDD7DE', // secondary-light (evidence)
  },
  grey: {
    50: '#FAFAFA', 100: '#F2F2F4', 200: '#E4E4E8', 300: '#C9C9D1', 400: '#AEAFBA',
    500: '#9394A3', 600: '#78798C', 700: '#5D5E75', 800: '#42445E', 900: '#272947', // all evidence
  },
} as const;

export const lightColors = {
  brandPrimary: '#EA580C',
  brandPrimaryPressed: '#C2410C',
  brandPrimaryTint: '#FFF4EB',     // icon tiles, selected rows
  brandPrimaryBorder: '#FED7AA',
  brandSecondary: '#1B2431',
  background: '#FFFFFF',
  surface: '#F2F2F4',              // grey-100: cards sitting on white
  surfaceRaised: '#FFFFFF',        // card/sheet that floats: white + border + shadow
  textPrimary: '#1B2431',
  textSecondary: '#5D5E75',
  textMuted: '#78798C',            // 4.28:1 on white: use only >=18px or non-essential
  textOnPrimary: '#FFFFFF',
  border: '#E4E4E8',
  borderStrong: '#C9C9D1',
  success: '#34A853', successText: '#1E7B38', successTint: '#E6F4EA',
  warning: '#F5B301', warningText: '#8A5300', warningTint: '#FFF4D6', // assumption: no warning in their CSS
  danger:  '#EA4335', dangerText:  '#C5221F', dangerTint:  '#FDE8E6',
  info:    '#227093', infoText:    '#227093', infoTint:    '#E3F0F5',
  scrim: 'rgba(27,36,49,0.45)',
} as const;

export const darkColors = {
  brandPrimary: '#EA580C',         // fills keep brand orange
  brandPrimaryPressed: '#C2410C',
  brandPrimaryText: '#FF8A3D',     // orange used as text/icon/chart line on navy
  brandPrimaryTint: 'rgba(234,88,12,0.16)',
  brandSecondary: '#1B2431',
  background: '#151F31',
  surface: '#1B2431',
  surfaceRaised: '#263244',        // cards on surface, drawer
  textPrimary: '#F5F7FA',
  textSecondary: '#B4BECB',
  textMuted: '#8C98A8',
  textOnPrimary: '#FFFFFF',
  border: '#2F3C50',
  borderStrong: '#415068',
  success: '#4ADE80', warning: '#FBBF24', danger: '#FF6B5E', info: '#5CC0E8',
  scrim: 'rgba(0,0,0,0.6)',
} as const;
```

### Contrast (WCAG 2.x, computed with the relative-luminance formula)

AA targets: 4.5 normal text, 3.0 large text (>=24px, or >=18.66px bold) and UI components.

Light:

| Pair | Ratio | Verdict |
|---|---|---|
| textPrimary `#1B2431` on `#FFFFFF` | 15.63 | pass AAA |
| textPrimary on surface `#F2F2F4` | 13.98 | pass |
| textSecondary `#5D5E75` on white / on `#F2F2F4` | 6.32 / 5.65 | pass |
| textMuted `#78798C` on white | 4.28 | fails normal AA, ok large only |
| grey-500 `#9394A3` on white | 3.00 | decorative / disabled only |
| white on primary `#EA580C` | 3.56 | fails normal AA; passes only as large/bold text (>=18.66px bold) or UI |
| white on primaryPressed `#C2410C` | 5.18 | pass |
| primary `#EA580C` as text on white | 3.56 | large/bold only |
| `#C2410C` text on white / on `#FFF4EB` | 5.18 / 4.78 | pass (use for orange text links) |
| `#B94700` on `#FFF4EB` (their own ad-hoc pair) | 4.89 | pass |
| white on success `#34A853` | 3.06 | fails; use dark text or successText |
| successText `#1E7B38` on white / on `#E6F4EA` | 5.32 / 4.69 | pass |
| white on error `#EA4335` | 3.92 | large only |
| dangerText `#C5221F` on white / on `#FDE8E6` | 5.80 / 4.93 | pass |
| info `#227093` on white / on `#E3F0F5` | 5.52 / 4.74 | pass |
| warningText `#8A5300` on `#FFF4D6` | 5.78 | pass |
| navy `#1B2431` on warning `#F5B301` | 8.44 | pass |

Dark:

| Pair | Ratio | Verdict |
|---|---|---|
| textPrimary `#F5F7FA` on bg `#151F31` / surface `#1B2431` / raised `#263244` | 15.38 / 14.57 / 12.06 | pass |
| textSecondary `#B4BECB` on surface / raised | 8.31 / 6.89 | pass |
| textMuted `#8C98A8` on surface / raised | 5.34 / 4.42 | pass on surface; 4.42 on raised is just under, bump to `#9AA6B6` if used for small text there |
| brandPrimaryText `#FF8A3D` on bg / surface | 7.04 / 6.67 | pass |
| raw `#EA580C` on surface `#1B2431` | 4.39 | UI/large only; use `#FF8A3D` for text |
| success `#4ADE80`, warning `#FBBF24`, danger `#FF6B5E`, info `#5CC0E8` on `#1B2431` | 8.97, 9.36, 5.60, 7.56 | pass |

Decision for the primary button: the site itself puts white on `#EA580C` (3.56). To stay AA either (a) set the label to 16px/700 minimum and accept the 3:1 "large/bold" rule only if it is >=18.66px bold, so use 18px bold + pressed color `#C2410C` for text-bearing fills, or (b) fill the button `#C2410C` (5.18). Recommended: keep the brand `#EA580C` for FAB/icon fills and large (18px, 700) button labels, and fill `#C2410C` only if a small label is needed. Note this in the README as a deliberate choice.

### Typography

```ts
// theme/typography.ts
export const fontFamily = {
  regular: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  semibold: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
} as const;

// size/lineHeight in px. Site values where they exist (h1..h6, body, small); the rest is assumption for mobile.
export const type = {
  display: { fontFamily: fontFamily.bold,     fontSize: 36, lineHeight: 44, letterSpacing: -0.5 }, // site h1
  title:   { fontFamily: fontFamily.bold,     fontSize: 25, lineHeight: 32, letterSpacing: -0.2 }, // site h3 size, bold per site usage (font-bold x81)
  heading: { fontFamily: fontFamily.bold,     fontSize: 18, lineHeight: 24, letterSpacing: 0 },    // site h5
  body:    { fontFamily: fontFamily.regular,  fontSize: 16, lineHeight: 22, letterSpacing: 0 },    // site body 16/20, +2 lh for touch
  bodyStrong: { fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 22, letterSpacing: 0 },
  caption: { fontFamily: fontFamily.medium,   fontSize: 12, lineHeight: 16, letterSpacing: 0.2 },  // site small
  overline:{ fontFamily: fontFamily.bold,     fontSize: 11, lineHeight: 14, letterSpacing: 0.8 },  // assumption, uppercase section labels
  number:  { fontFamily: fontFamily.bold,     fontSize: 32, lineHeight: 36, letterSpacing: -0.3 }, // assumption: stat values, tabular-nums
  numberLg:{ fontFamily: fontFamily.bold,     fontSize: 56, lineHeight: 60, letterSpacing: -1 },   // assumption: gauge center value
} as const;
```

### Spacing, radii, elevation

```ts
// theme/layout.ts
export const space = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64 } as const; // 4-pt

export const radius = {
  xs: 4,   // site rounded-0.5, chips, thin bars
  sm: 6,   // site rounded-0.75, buttons
  md: 8,   // site rounded-1, inputs
  lg: 12,  // site rounded-1.5, list rows
  xl: 16,  // site rounded-2, cards, icon tiles
  sheet: 24, // site rounded-3, bottom drawer top corners
  pill: 999,
} as const;

// RN shadows (iOS shadow* + Android elevation). Colors from site shadow rgba.
export const elevation = {
  none: {},
  sm: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 2,  shadowOffset: { width: 0, height: 1 },  elevation: 1 },  // site shadow-sm
  md: { shadowColor: '#1B2431', shadowOpacity: 0.10, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },  elevation: 4 },  // cards pressed/raised
  lg: { shadowColor: '#141F33', shadowOpacity: 0.16, shadowRadius: 24, shadowOffset: { width: 0, height: 8 },  elevation: 8 },  // site 0 8px 24px rgba(24,48,67,.16)
  sheet: { shadowColor: '#000', shadowOpacity: 0.10, shadowRadius: 20, shadowOffset: { width: 0, height: -10 }, elevation: 16 }, // site upward 0 -10px 20px -10px
  fab: { shadowColor: '#EA580C', shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 8 },    // orange glow, assumption from site orange shadows
} as const;
```

Elevation rule that matches the site: on light, separate surfaces with a 1px `border` (`#E4E4E8`) first, shadow second. On dark, shadows are invisible, so use `surfaceRaised` + `border` and skip shadow except for the drawer.

## 4. Component mapping

| Component | Tokens | Brand-specific detail |
|---|---|---|
| **Screen** | `background`, horizontal padding `space[4]` (16), `StatusBar` style by theme | White page with navy text on light, `#151F31` on dark. Set the status-bar background to `#1B2431` if a navy header is used (matches `theme-color`). Safe-area insets via `react-native-safe-area-context`. |
| **Text** | `type.*`, `textPrimary/Secondary/Muted`, `brandPrimaryText` for links | Variants: `display`, `title`, `heading`, `body`, `bodyStrong`, `caption`, `overline`, `number`, `numberLg`. Site is bold-heavy (bold x81 vs medium x3): headings and labels bold, body regular. Digits `tabular-nums`. Never use `fontWeight`; select by `fontFamily` key. |
| **Card** | `surfaceRaised`, `border`, `radius.xl` (16), padding `space[4]`, `elevation.sm` (light only) | Site cards = 1px grey-200 border + `shadow-sm`, 16px radius. Orange appears only as a thin accent (left inset 3px bar `#FF660B` seen in site selected states) or on icon tiles. |
| **StatusPill / Badge** | Fill tint + `*Text` color, `radius.pill` or `radius.xs`, `type.caption` bold, padding `4/8` | Tint-bg + dark-text pairs (success `#E6F4EA`/`#1E7B38`, warning `#FFF4D6`/`#8A5300`, danger `#FDE8E6`/`#C5221F`, info `#E3F0F5`/`#227093`). Site badge (cart count) is a solid orange circle, white 12px bold: use that for numeric counts. Always pair color with text or icon, not color alone. |
| **PrimaryButton** | `brandPrimary` fill, `brandPrimaryPressed` on press, `textOnPrimary`, `radius.sm` (6) or `radius.md` (8), min height 48, `type.heading` 18/700 label | Site button: flat orange, white label, 6px radius, hover = opacity .75 (in RN: pressed state `#C2410C` or opacity .85, 200ms). No gradient, no shadow. Label must be >=18px bold to satisfy contrast (3.56:1). Secondary button: transparent, 1px `brandPrimary` border, orange (`#C2410C`) text. Disabled: `grey-200` fill, `grey-500` text. |
| **IconButton / FAB** | `brandPrimary` fill, white icon, `radius.pill`, 56 FAB / 40-44 icon button, `elevation.fab` | Site's circular badge is solid orange + white. Icon tile variant: 40x40, `brandPrimaryTint` bg, `radius.xl`->12-16, orange icon, inverts to solid orange + white icon when pressed (copied from `.group-hover` tile behavior). Icons: line style, 2px stroke, rounded (site category icons are SVG line art; assumption on exact stroke), use `@expo/vector-icons` Feather or Lucide to match. |
| **ListRow** | `background`/`surface`, `border` bottom hairline, `space[4]` padding, leading icon tile, `type.bodyStrong` title, `textSecondary` subtitle, chevron `textMuted` | Min height 56. Divider `#E4E4E8` 1px inset to text start. Selected row: `brandPrimaryTint` bg + 3px left bar `#FF660B`. |
| **SectionHeader** | `type.heading` or `type.overline`, `textPrimary`, optional action link `brandPrimaryText` | Bold title left, "See all" link right in orange (`#C2410C` on light for AA). Spacing `space[6]` above, `space[2]` below. |
| **BottomDrawer surface + handle** | `surfaceRaised`, top radius `radius.sheet` (24), `elevation.sheet`, scrim `scrim`; handle 36x4, `radius.pill`, color `grey-300` (light) / `#415068` (dark) | Site's upward shadow `0 -10px 20px -10px rgba(0,0,0,.1)` fits the sheet. Handle centered, 8px from top; content padding 16. Optional 1px top border `border`. White sheet on light, `#263244` on dark. |
| **Charts** | See below | Orange is the data hero; navy and grey as supporting. |

Chart colors:

```ts
export const chart = {
  line: '#EA580C',              // light; dark uses #FF8A3D
  lineFill: 'rgba(234,88,12,0.12)', // area under line, gradient to 0
  gridLine: '#E4E4E8',          // dark: '#2F3C50'
  axisLabel: '#78798C',         // dark: '#8C98A8'
  barPrimary: '#EA580C',
  barSecondary: '#1B2431',      // dark: '#8C98A8'
  barMuted: '#E4E4E8',          // unselected bars; dark: '#2F3C50'
  gaugeTrack: '#F2F2F4',        // dark: '#2F3C50'
  gaugeFill: '#EA580C',         // dark: '#FF8A3D'
  gaugeFillOk: '#34A853',
  gaugeFillWarn: '#F5B301',
  gaugeFillBad: '#EA4335',
  gaugeNeedle: '#1B2431',       // dark: '#F5F7FA'
} as const;
```

Rules: a single series is orange; a second series is navy (light) or `#8C98A8` (dark). Gauge track is the quiet neutral, fill is orange by default and switches to semantic green/amber/red only when the value has a threshold meaning (e.g. battery, fuel). Rounded caps on gauge and line (`strokeLinecap: 'round'`), bar top radius 4 (`radius.xs`).

## 5. Open points

- Autofixer sells car parts; the take-home app is a driver app, so no app-specific brand evidence exists. Dark theme, warning color, chart colors and mobile type sizes (number/overline) are assumptions.
- Logo accent (`#F16813`/`#F08437`) differs from UI orange (`#EA580C`). If the app shows the logo, use the SVG as-is, not recolored.
- Only `autofixer.com` home and CSS were analysed in depth. `pl.autofixer.com` responded 200 and shares the same app; `/about-us` returned 404; LinkedIn banner not fetched (login wall, not attempted). Inner pages were not needed because all colors come from the shared Tailwind CSS bundle.
