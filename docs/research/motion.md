# Motion and haptics spec

Researched 2026-12-13. Sources: Context7 (Expo SDK docs "latest" = SDK 58, Reanimated docs, Gesture Handler docs, gorhom/bottom-sheet repo), the Expo repo's `bundledNativeModules.json` per SDK branch, `api.expo.dev/v2/versions/latest`, npm registry, GitHub issues of gorhom/react-native-bottom-sheet. Items marked **(verify)** come from memory or one source and need a check on the emulator.

## 1. Stack and versions

Latest stable Expo SDK is **58** (`expo@latest` = 58.x, template `expo-template-default@sdk-58`). SDK 59 exists only as beta (`next`). Expo Go for SDK 58 is published (Android client 58.0.7), so `npx expo start` then `a` on an emulator installs the right Expo Go by itself. Start the app with `npx create-expo-app@latest` and confirm `"expo": "~58.x"` in package.json.

| Package | Version bundled by SDK 58 (`npx expo install`) |
|---|---|
| expo | ~58.1.x |
| react-native | 0.88.2 (React 19.3.0) |
| react-native-reanimated | 4.7.1 |
| react-native-worklets | 0.13.0 (required with Reanimated 4; install both) |
| react-native-gesture-handler | ~3.3.0 (hook API, see below) |
| react-native-svg | 15.16.0 |
| expo-haptics | ~58.0.8 |
| expo-image | ~58.0.19 |
| expo-linear-gradient | ~58.0.4 |
| @shopify/react-native-skia | 2.14.0 |

Install: `npx expo install react-native-reanimated react-native-worklets react-native-gesture-handler react-native-svg expo-haptics expo-image`. Per the Expo docs, no manual Babel config is needed: the Reanimated/worklets plugin is wired into `babel-preset-expo`. Do not add `react-native-reanimated/plugin` to babel.config.js by hand.

Things that differ from older tutorials, and bite on this stack:

1. **Reanimated 4 + Worklets split.** `runOnJS` is replaced by `scheduleOnRN` from `react-native-worklets` (Reanimated migration guide). Use it for haptics and state callbacks fired from the UI thread.
2. **Gesture Handler 3 hook API.** `Gesture.Pan()` becomes `usePanGesture({...})`; `onStart` becomes `onActivate`, `onEnd` becomes `onDeactivate`, and `onDeactivate`/`onFinalize` no longer get a `success` argument, the event has `canceled` instead (inverted logic). Callbacks run on the UI thread by default when Reanimated is installed. `GestureDetector` and `GestureHandlerRootView` stay. Sketches below use the hook API. Whether the old `Gesture.Pan()` still works in 3.3 **(verify)**; do not rely on it.
3. **Reanimated 4 docs list new spring defaults** (`damping 120, stiffness 900, mass 4`; the older defaults were 10/100/1). Never call `withSpring` without an explicit config. All numbers below set `mass` explicitly.
4. **New Architecture only.** RN 0.88 has no legacy architecture, and Reanimated 4 requires it. Nothing to enable. Remember this when googling: advice about `newArchEnabled` flags is obsolete.
5. **Android emulator pitfalls.**
   - If the AVD has "Remove animations" on (developer options, animation scales = 0), `useReducedMotion()` returns true and every spring with `ReduceMotion.System` jumps to its end value. It looks like "animations are broken". Check `adb shell settings get global animator_duration_scale` (should be `1.0`).
   - Judge smoothness with `npx expo start --no-dev --minify`. Dev mode in Expo Go on an emulator is noticeably slower.
   - Use an AVD with hardware graphics (Graphics: Hardware GLES) and an API 34+ image so the haptic constants in section 5 exist.
   - `useReducedMotion` is read at app start; toggling the setting later does not re-render.
   - Haptics do nothing visible on the emulator (section 5).

## 2. Drawer: gorhom vs custom

### State of @gorhom/bottom-sheet (checked 2026-12-13)

- Latest `5.2.14`, published 2026-05-09; last push to the repo the same day. Seven months without a release.
- Peer dependencies: `react-native-reanimated >=3.16.0 || >=4.0.0-`, `react-native-gesture-handler >=2.16.1`. It installs without errors on SDK 58 (Reanimated 4.7.1, GH 3.3).
- Reanimated 4 needs the `react-native-worklets/plugin` in its own example app; with `babel-preset-expo` that is automatic.
- Open issues on the current stack: #2799 (default spring keeps running ~200 ms after the sheet has settled on Reanimated 4; rest thresholds ignored), #2809 (one `present()` starts the mount animation twice, `onAnimate` fires twice), #2803, #2795 (modal reopens when another modal is dismissed). Several PRs with fixes are open and unmerged.
- Its internals use the old gesture API of GH 2. Whether the library itself works with GH 3.3 on Android I could not confirm from docs **(verify)**; nothing in the issue list says it is broken.

### Comparison

| Criterion | gorhom BottomSheetModal | Custom sheet (usePanGesture + springs) |
|---|---|---|
| Time to working sheet | 10 minutes | 40 to 60 minutes |
| Reliability on emulator in 2 h | Probably fine, but two open bugs about doubled / lingering animation on Reanimated 4 sit exactly on the path we care about (open and settle) | Fully under our control; ~120 lines, one gesture, one shared value |
| Control over feel | Config props (`animationConfigs`, snap points); the spring, backdrop curve and haptic hooks are indirect | Total: spring per phase, velocity handoff, rubber band, threshold haptic, backdrop tied to the same shared value |
| Shows craft to graders | Reads as "used a library" | Reads as the thing the brief asks for: spring opening, close by gesture, haptics at specific moments |
| Haptic at threshold during drag | Awkward (needs `animatedPosition` reaction) | One `useAnimatedReaction` |
| Risk | Library bug eats the budget | Our own bug, but ours to fix |

**Recommendation: custom sheet.** The brief grades motion craft, the sheet is a single snap point (open / closed), and a custom version lets the backdrop, background scale, haptics and content stagger hang off one shared `translateY`. gorhom's value (multiple snap points, keyboard handling, scrollable content integration) is not needed here. Mention gorhom in the README as the production choice and why it was not used.

Keep the sheet content non-scrolling (random text is short, fixed image height, chart) so a vertical pan on the whole sheet has no scroll conflict. If scrolling is needed, attach the pan to the handle and header only.

## 3. Chart

| Option | Verdict |
|---|---|
| react-native-svg + Reanimated animated props | **Pick.** Bundled in Expo Go, Reanimated 4 docs have a dedicated "Animating SVG" guide: `Animated.createAnimatedComponent(Circle)` with `useAnimatedProps`; `strokeDashoffset`, `strokeDasharray`, `strokeWidth`, `opacity`, `fill`, `stroke` animate on Android. Runs on the UI thread. Smallest code for a gauge. |
| victory-native (Skia) | Reject. `victory-native@44.0.0` peer-requires `react-native-skia >=2.15.5 <3`, SDK 58 bundles Skia **2.14.0** (npm peerDependencies vs `bundledNativeModules.json`). Version clash inside Expo Go, plus the heavy dependency, for a chart that is 40 lines of SVG. |
| Plain Views | Fine for bars (scaleY or height springs), useless for a gauge arc. Keep as fallback only. |

**Chart choice: animated gauge ring** (SVG circle with `strokeDashoffset`, count-up number in the center, small animated tick marks optional). A circle's circumference is exact (`2 * PI * r`), so no `getTotalLength` is needed. A line sparkline would need path length, which is awkward in react-native-svg; skip it. Optional second element: 5 to 7 bars from plain Views next to the gauge, staggered `scaleY`, if time allows.

Count-up text: Reanimated cannot animate `Text` children. Use `Animated.createAnimatedComponent(TextInput)` with `editable={false}` and `animatedProps` carrying `text` plus `defaultValue` (Android needs `defaultValue` as well) **(verify on emulator)**. Fallback: skip the count-up and render the final number with `Appear`.

## 4. Motion spec

All springs use the physics form `{ mass, stiffness, damping }`. Damping ratio is `zeta = damping / (2 * sqrt(stiffness * mass))`. Overshoot for `zeta < 1` is `exp(-pi * zeta / sqrt(1 - zeta^2))`.

### 4.1 Spring tokens (`motion/tokens.ts`)

| Token | mass | stiffness | damping | zeta | Overshoot | Use |
|---|---|---|---|---|---|---|
| `sheetOpen` | 1 | 250 | 24 | 0.76 | ~2.8% | Sheet opening; visible but small lift past the top, hidden by 48 px bottom overbleed |
| `sheetClose` | 1 | 225 | 30 | 1.00 | 0 | Sheet closing (button, backdrop tap, gesture release). Pass gesture velocity in. `overshootClamping: true` |
| `sheetSnapBack` | 1 | 300 | 22 | 0.64 | ~7% | Released below threshold, springs back with a little life |
| `pressIn` | 0.5 | 500 | 20 | 0.63 | ~8% | Card or button press scale to 0.97 |
| `pressOut` | 0.5 | 500 | 20 | 0.63 | ~8% | Back to 1.0 |
| `layout` | 1 | 260 | 26 | 0.80 | ~1.5% | `LinearTransition`, list reorder, height change |
| `gauge` | none | | | | | `withTiming`, 900 ms, `Easing.bezier(0.22, 1, 0.36, 1)` (springs are wrong for a draw-in: no overshoot on a ring that must stop at its value) |

Timing token: `ease = Easing.bezier(0.22, 1, 0.36, 1)` (out-expo-like) for entrances; `Easing.bezier(0.4, 0, 1, 1)` for exits.

### 4.2 Sheet geometry and phases

- `H` = measured sheet height (`onLayout`). Sheet is absolutely positioned at the bottom with `paddingBottom: 48` extra height hidden below the screen edge (overbleed for the open overshoot).
- `translateY` shared value: `H` (closed) to `0` (open). Everything derives from it.
- **Open:** `translateY.value = withSpring(0, sheetOpen)`. Mount the sheet at `translateY = H` first (measure, then animate) so there is no first-frame flash. Content is regenerated (new random text) on each open, then unmounted after close so entering animations replay.
- **Close:** `translateY.value = withSpring(H, { ...sheetClose, velocity }, finished => finished && unmount)`.
- Backdrop is a pressable layer; tap closes.

### 4.3 Dismiss by gesture

Pan on the sheet, vertical only: `activeOffsetY: [-8, 8]`, `failOffsetX: [-24, 24]`.

- While dragging: `translateY = clamp` with rubber band above the top: `y = start + translationY; if (y < 0) y = y * 0.12`. Below, 1:1.
- On release compute a projected end point, which makes flicks work:
  `projected = translateY + velocityY * 0.18` (velocity in px/s)
  - **Dismiss** if `translateY > H * 0.30` or `velocityY > 900` or `projected > H * 0.5`.
  - **Always snap back** if `velocityY < -500` (upward flick) regardless of distance.
  - Otherwise snap back.
- Distance threshold `0.30 * H` (about 150 to 180 px on a 520 px sheet); velocity threshold `900 px/s` down.
- **Threshold-crossing haptic during the drag:** a single tick when `translateY` crosses `0.30 * H` in either direction, with hysteresis (arm again only after moving 16 px away from the line) so it does not buzz on jitter. Shared value `pastThreshold` holds the state.
- On release, hand the finger velocity to the spring: `velocity: event.velocityY`.

### 4.4 Backdrop and depth

Derive from `translateY`; no separate animation:

- Backdrop opacity: `interpolate(translateY, [0, H], [0.55, 0], Extrapolation.CLAMP)`, black. Do not use a linear fade for the last 20%: use `interpolate(translateY, [0, H * 0.85, H], [0.55, 0.08, 0])` so it does not linger visibly while the sheet is almost gone.
- Home screen content scale: `interpolate(translateY, [0, H], [0.94, 1])` with `borderRadius` 0 to 20 (iOS-modal depth effect). Needs `progress` (0 to 1) exposed from the sheet provider through context; the home screen reads it in `useAnimatedStyle`. On Android keep `overflow: hidden` on the wrapper for the radius.
- Sheet itself: top corners radius 28, handle 36 x 4 px at 8 px from the top, handle opacity 0.35.

### 4.5 Staggered content entrance (drawer)

Items: title, body text, image, chart card, footer action. Trigger when the open spring is about 40% in, i.e. a fixed `baseDelay = 140 ms` after the open starts (do not wait for the spring to settle).

| Item index | Delay | Duration | Easing | From | To |
|---|---|---|---|---|---|
| i | `140 + i * 65` ms | 420 ms | `ease` | translateY 18, opacity 0 | translateY 0, opacity 1 |

- Image additionally scales 1.04 to 1.0 over 700 ms (slow settle, tasteful), and `expo-image` `transition={250}` for the fade-in once loaded (placeholder with a blurhash or solid color).
- Chart starts its draw-in at delay `140 + 3 * 65 + 120 = 455` ms, after its card has appeared.
- Use `withDelay` + `withTiming` driven by a shared `progress` per item (see `Appear`). Reanimated's `FadeInDown.delay().duration().easing()` is a fine alternative for the home list (section 4.8) where gating on the sheet is not needed.

### 4.6 Gauge draw-in

- Ring: radius 54, stroke 10, round caps, track at 12% opacity.
- `strokeDasharray = C` (circumference), `strokeDashoffset = C * (1 - value * progress)`.
- `progress` 0 to 1: `withDelay(455, withTiming(1, { duration: 900, easing: ease }))`.
- Center number counts up with the same `progress`, tabular numerals.
- Tick on completion: `Haptics success` only when the value is above a "good" threshold (section 5).
- Reduced motion: `progress` set to 1 immediately.

### 4.7 Press feedback

- Pressable card or button: `scale` to 0.97 with `pressIn` on press-in, back to 1 with `pressOut`. Use Gesture Handler `Pressable` (exported by GH 3) or a `usePanGesture`-free approach: RN `Pressable` `onPressIn`/`onPressOut` driving a shared value is enough and safer.
- Open button: also lifts shadow/elevation by opacity of an underlying shadow layer, not by animating `elevation` (Android elevation animation is janky).

### 4.8 Home screen motion

- List/cards entrance: `FadeInDown.delay(80 + i * 55).duration(420).easing(ease)` plus `springify` not needed.
- State change (for example a filter or segmented control toggling which cards are visible, or a card expanding): wrap items in `Animated.View` with `layout={LinearTransition.springify().mass(1).stiffness(260).damping(26)}`, `entering={FadeIn.duration(220)}`, `exiting={FadeOut.duration(150)}`. Keep the number of animated siblings under about 10. Do not mix layout animations with `FlatList` cell recycling; use a plain `map`.
- Segmented control thumb: translateX with `layout` spring token, selection haptic on change.
- Scroll header: optional, collapse title scale on scroll via `useAnimatedScrollHandler`. Skip unless time remains.

### 4.9 Reduced motion

`const reduced = useReducedMotion()` (synchronous, read at app start).

- Springs: pass `reduceMotion: ReduceMotion.System` (default); gesture-driven movement still follows the finger.
- Sheet open/close with `reduced`: replace the slide with a 150 ms `withTiming` opacity fade and no translate; backdrop fade stays; scale on home screen off.
- `Appear`: delay 0, duration 0, no translate.
- Gauge: instant. Layout transitions: `LinearTransition.reduceMotion(ReduceMotion.System)`.
- Haptics are not motion; they stay, but keep their own toggle in settings if there is one.

## 5. Haptics

### 5.1 What expo-haptics does on Android (docs, SDK 58)

- `impactAsync(style)`, `notificationAsync(type)`: on Android "simulated using `Vibrator`" (needs the `VIBRATE` permission, which the library declares). The docs state the Vibrator API is not recommended for haptics.
- `selectionAsync()`: selection change.
- **`performAndroidHapticsAsync(type)`**: Android only, uses the device haptic engine (`View.performHapticFeedback` constants), no `VIBRATE` permission. Enum `AndroidHaptics`: `Confirm`, `Reject`, `Gesture_Start`, `Gesture_End`, `Drag_Start`, `Long_Press`, `Context_Click`, `Virtual_Key`, `Virtual_Key_Release`, `Keyboard_Tap`, `Keyboard_Press`, `Keyboard_Release`, `Clock_Tick`, `Segment_Tick`, `Segment_Frequent_Tick`, `Toggle_On`, `Toggle_Off`, `Text_Handle_Move`, `No_Haptics`.
- Minimum Android API per constant **(verify, from memory of the Android `HapticFeedbackConstants` docs)**: `Virtual_Key`, `Long_Press`, `Context_Click`, `Clock_Tick` old and safe; `Confirm`, `Reject`, `Gesture_Start`, `Gesture_End` API 30; `Segment_Tick`, `Segment_Frequent_Tick`, `Toggle_On/Off`, `Drag_Start`, `No_Haptics` API 34. The wrapper must catch and fall back to `impactAsync`.
- User setting "touch feedback / vibration" off silences everything; nothing to do about it.

### 5.2 Moment map

Semantic names are what components call; `haptics.ts` maps them per platform.

| Moment | Semantic | iOS | Android (`performAndroidHapticsAsync`) | Notes |
|---|---|---|---|---|
| Press-in on the open button / cards | `tap` | `impact Light` | `Virtual_Key` | Fire on press-in, not on release |
| Sheet starts opening (button released) | `open` | `impact Medium` | `Gesture_Start` | At the moment the spring starts |
| Sheet open settles | `settle` | `impact Soft` | skip | Fire only if the spring overshot (`sheetOpen`); otherwise skip, it doubles up with `open` 450 ms earlier |
| Drag crosses dismiss threshold (either way) | `threshold` | `selection` | `Segment_Tick` | Once per crossing with hysteresis |
| Released and dismissing (gesture or backdrop tap or close button) | `close` | `impact Light` | `Gesture_End` | At release, not at unmount |
| Released and snapping back | `snapBack` | `impact Soft` | `Clock_Tick` | Short, soft |
| Segmented control / switch change | `toggle(on)` | `selection` | `Toggle_On` / `Toggle_Off` | One call per change |
| Success state (for example gauge reaches a good value, action done) | `success` | `notification Success` | `Confirm` | Not on every open; only a meaningful state |
| Warning / invalid action | `warning` | `notification Warning` | `Reject` | Rare |

Rules: at most one haptic per 40 ms (wrapper throttles), never on every frame, never during the backdrop fade. Call from the UI thread with `scheduleOnRN(haptics.threshold)`; the functions themselves are plain JS.

### 5.3 Emulator and demonstration

The Android emulator has no vibration motor, and `performHapticFeedback` produces nothing visible. Do not claim the haptics were tested there. To make them demonstrable:

1. **Dev haptics indicator:** the wrapper emits events to a small `HapticsToast` (a pill at the top of the screen: `haptic: threshold`, fades in 120 ms, out after 700 ms), shown only when `__DEV__` or a "Show haptics" switch in the app is on. This also gives graders something to see in a screen recording. Make it clearly a debug aid, off by default in a production build.
2. **Physical device:** `npx expo start`, scan the QR in Expo Go on an Android phone and record a short screen video with the feel noted in the README. If the candidate has a phone, this is the real proof.
3. **adb evidence:** on API 31+ `adb shell dumpsys vibrator_manager` lists recent vibration requests **(verify)**; `Vibrator` calls from `impactAsync` may appear there, `performHapticFeedback` calls will not. Treat as a bonus.
4. README section "Haptics" with the table from 5.2.

## 6. Code sketches (TypeScript, sketches only)

Imports omitted unless they teach something. File layout suggestion: `motion/tokens.ts`, `motion/haptics.ts`, `motion/Appear.tsx`, `sheet/useSheet.ts`, `sheet/Sheet.tsx`, `chart/Gauge.tsx`.

### 6.1 `motion/tokens.ts`

```ts
import { Easing, type WithSpringConfig } from 'react-native-reanimated';

export const spring = {
  sheetOpen:     { mass: 1,   stiffness: 250, damping: 24 },
  sheetClose:    { mass: 1,   stiffness: 225, damping: 30, overshootClamping: true },
  sheetSnapBack: { mass: 1,   stiffness: 300, damping: 22 },
  press:         { mass: 0.5, stiffness: 500, damping: 20 },
  layout:        { mass: 1,   stiffness: 260, damping: 26 },
} satisfies Record<string, WithSpringConfig>;

export const ease = Easing.bezier(0.22, 1, 0.36, 1);

export const sheetTuning = {
  dismissDistance: 0.30,     // fraction of H
  dismissVelocity: 900,      // px/s downward
  upwardFlickCancel: -500,   // px/s
  projectionSeconds: 0.18,
  rubberBand: 0.12,
  thresholdHysteresis: 16,   // px
  backdropMax: 0.55,
};
```

### 6.2 `useSheet` hook API

```ts
export type SheetApi = {
  /** 0 = closed, 1 = open; derived from translateY. Read in worklets (backdrop, home scale). */
  progress: SharedValue<number>;
  translateY: SharedValue<number>;
  height: SharedValue<number>;
  isMounted: boolean;               // state: keep the sheet in the tree while animating out
  open: () => void;                 // regenerates content, haptics.open(), springs to 0
  close: (velocity?: number) => void;
  gesture: ReturnType<typeof usePanGesture>;
  onLayout: (e: LayoutChangeEvent) => void;
};

export function useSheet(): SheetApi {
  const reduced = useReducedMotion();
  const height = useSharedValue(0);
  const translateY = useSharedValue(1000);            // off-screen until measured
  const startY = useSharedValue(0);
  const pastThreshold = useSharedValue(false);
  const [isMounted, setMounted] = useState(false);

  const progress = useDerivedValue(() =>
    height.value === 0 ? 0 : 1 - clamp(translateY.value / height.value, 0, 1));

  const unmount = useCallback(() => setMounted(false), []);

  const close = useCallback((velocity = 0) => {
    haptics.close();
    translateY.value = reduced
      ? withTiming(height.value, { duration: 150 }, f => f && scheduleOnRN(unmount))
      : withSpring(height.value, { ...spring.sheetClose, velocity },
          f => f && scheduleOnRN(unmount));
  }, [reduced]);

  const open = useCallback(() => {
    setMounted(true);                                  // mounts at translateY = height
    haptics.open();
    translateY.value = reduced
      ? withTiming(0, { duration: 150 })
      : withSpring(0, spring.sheetOpen);
  }, [reduced]);

  // threshold tick while dragging
  useAnimatedReaction(
    () => translateY.value > height.value * sheetTuning.dismissDistance,
    (past, prev) => {
      if (prev !== null && past !== prev && isDragging.value) scheduleOnRN(haptics.threshold);
    });

  // gesture: see 6.3
  return { progress, translateY, height, isMounted, open, close, gesture, onLayout };
}
```

(`open` must wait for `onLayout` to set `height` before the first spring; guard with `height.value > 0` or run the spring in the layout callback on the first open.)

### 6.3 Pan gesture and spring logic

```ts
const isDragging = useSharedValue(false);

const gesture = usePanGesture({
  activeOffsetY: [-8, 8],
  failOffsetX: [-24, 24],
  onActivate: () => {
    cancelAnimation(translateY);                      // grab a moving sheet
    startY.value = translateY.value;
    isDragging.value = true;
  },
  onUpdate: (e) => {
    const y = startY.value + e.translationY;
    translateY.value = y < 0 ? y * sheetTuning.rubberBand : y;
  },
  onDeactivate: (e) => {
    isDragging.value = false;
    const H = height.value;
    const projected = translateY.value + e.velocityY * sheetTuning.projectionSeconds;
    const dismiss =
      e.velocityY > -500 &&                           // upward flick always cancels
      (translateY.value > H * sheetTuning.dismissDistance ||
       e.velocityY > sheetTuning.dismissVelocity ||
       projected > H * 0.5);
    if (dismiss) {
      scheduleOnRN(haptics.close);
      translateY.value = withSpring(H, { ...spring.sheetClose, velocity: e.velocityY },
        f => f && scheduleOnRN(unmount));
    } else {
      scheduleOnRN(haptics.snapBack);
      translateY.value = withSpring(0, { ...spring.sheetSnapBack, velocity: e.velocityY });
    }
  },
});

const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
const backdropStyle = useAnimatedStyle(() => ({
  opacity: interpolate(translateY.value, [0, height.value * 0.85, height.value],
    [sheetTuning.backdropMax, 0.08, 0], Extrapolation.CLAMP),
}));
// <GestureDetector gesture={gesture}><Animated.View style={[styles.sheet, sheetStyle]} /></GestureDetector>
```

The callback for `close` called from the button must not fire `haptics.close` twice; keep the haptic in exactly one place per path (button path in `close`, gesture path in `onDeactivate`).

### 6.4 `Appear` wrapper

```tsx
type AppearProps = {
  index: number;
  trigger: boolean;                 // true when the sheet starts opening
  baseDelay?: number;               // default 140
  stepDelay?: number;               // default 65
  distance?: number;                // default 18
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function Appear({ index, trigger, baseDelay = 140, stepDelay = 65,
                         distance = 18, children, style }: AppearProps) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0);

  useEffect(() => {
    if (!trigger) { p.value = 0; return; }
    p.value = reduced
      ? 1
      : withDelay(baseDelay + index * stepDelay, withTiming(1, { duration: 420, easing: ease }));
  }, [trigger, reduced]);

  const a = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: [{ translateY: (1 - p.value) * distance }],
  }));
  return <Animated.View style={[style, a]}>{children}</Animated.View>;
}
```

### 6.5 Animated gauge arc

```tsx
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

const R = 54, STROKE = 10, SIZE = 2 * (R + STROKE), C = 2 * Math.PI * R;

export function Gauge({ value, trigger }: { value: number; trigger: boolean }) {  // value 0..1
  const reduced = useReducedMotion();
  const p = useSharedValue(0);

  useEffect(() => {
    p.value = !trigger ? 0 : reduced ? 1
      : withDelay(455, withTiming(1, { duration: 900, easing: ease },
          f => f && value >= 0.7 && scheduleOnRN(haptics.success)));
  }, [trigger, value]);

  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - value * p.value) }));
  const labelProps = useAnimatedProps(() => {
    const t = `${Math.round(value * p.value * 100)}`;
    return { text: t, defaultValue: t };               // Android needs defaultValue (verify)
  });

  return (
    <View style={{ width: SIZE, height: SIZE }}>
      <Svg width={SIZE} height={SIZE}>
        <G rotation={-90} originX={SIZE / 2} originY={SIZE / 2}>
          <Circle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke="#fff" strokeOpacity={0.12}
                  strokeWidth={STROKE} fill="none" />
          <AnimatedCircle cx={SIZE / 2} cy={SIZE / 2} r={R} stroke="#4ADE80"
            strokeWidth={STROKE} strokeLinecap="round" fill="none"
            strokeDasharray={C} animatedProps={ringProps} />
        </G>
      </Svg>
      <AnimatedTextInput editable={false} animatedProps={labelProps}
        style={styles.gaugeLabel} />
    </View>
  );
}
```

### 6.6 `haptics.ts` wrapper

```ts
import { Platform } from 'react-native';
import * as Expo from 'expo-haptics';

type Kind = 'tap' | 'open' | 'settle' | 'threshold' | 'close' | 'snapBack'
          | 'toggleOn' | 'toggleOff' | 'success' | 'warning';

const ios: Record<Kind, () => Promise<void>> = {
  tap:       () => Expo.impactAsync(Expo.ImpactFeedbackStyle.Light),
  open:      () => Expo.impactAsync(Expo.ImpactFeedbackStyle.Medium),
  settle:    () => Expo.impactAsync(Expo.ImpactFeedbackStyle.Soft),
  threshold: () => Expo.selectionAsync(),
  close:     () => Expo.impactAsync(Expo.ImpactFeedbackStyle.Light),
  snapBack:  () => Expo.impactAsync(Expo.ImpactFeedbackStyle.Soft),
  toggleOn:  () => Expo.selectionAsync(),
  toggleOff: () => Expo.selectionAsync(),
  success:   () => Expo.notificationAsync(Expo.NotificationFeedbackType.Success),
  warning:   () => Expo.notificationAsync(Expo.NotificationFeedbackType.Warning),
};

const android: Record<Kind, Expo.AndroidHaptics | null> = {
  tap: Expo.AndroidHaptics.Virtual_Key,
  open: Expo.AndroidHaptics.Gesture_Start,
  settle: null,
  threshold: Expo.AndroidHaptics.Segment_Tick,
  close: Expo.AndroidHaptics.Gesture_End,
  snapBack: Expo.AndroidHaptics.Clock_Tick,
  toggleOn: Expo.AndroidHaptics.Toggle_On,
  toggleOff: Expo.AndroidHaptics.Toggle_Off,
  success: Expo.AndroidHaptics.Confirm,
  warning: Expo.AndroidHaptics.Reject,
};

let last = 0;
const listeners = new Set<(k: Kind) => void>();             // HapticsToast subscribes (dev aid)

async function fire(kind: Kind) {
  const now = Date.now();
  if (now - last < 40) return;                               // throttle
  last = now;
  listeners.forEach(l => l(kind));
  try {
    if (Platform.OS === 'android') {
      const t = android[kind];
      if (t) await Expo.performAndroidHapticsAsync(t);
    } else {
      await ios[kind]();
    }
  } catch (e) {
    // constant not supported on this API level: fall back, but surface it in dev
    if (__DEV__) console.warn('[haptics] fallback for', kind, e);
    await Expo.impactAsync(Expo.ImpactFeedbackStyle.Light).catch(() => undefined);
  }
}

export const haptics = {
  tap: () => fire('tap'), open: () => fire('open'), settle: () => fire('settle'),
  threshold: () => fire('threshold'), close: () => fire('close'), snapBack: () => fire('snapBack'),
  toggle: (on: boolean) => fire(on ? 'toggleOn' : 'toggleOff'),
  success: () => fire('success'), warning: () => fire('warning'),
  subscribe: (l: (k: Kind) => void) => { listeners.add(l); return () => listeners.delete(l); },
};
```

Note: `haptics.*` functions are called from worklets through `scheduleOnRN(haptics.x)`, so they must be stable references (module-level, as above).

## 7. Open points for the architect

- Confirm on the emulator, in the first 15 minutes, before building on them: (a) Expo Go SDK 58 launches and a `withSpring` box moves with GH 3 `usePanGesture`; (b) the TextInput `animatedProps` count-up renders on Android; (c) `performAndroidHapticsAsync` resolves without throwing on the AVD API level. If (b) fails, drop the count-up. If (c) throws for new constants, the wrapper's fallback handles it.
- Do not add gorhom, victory-native or Skia. Fewer dependencies, fewer version clashes.
- A README paragraph should state: why custom sheet, the spring tokens table, the haptics map, and that haptics were verified on a physical device or only via the dev indicator, whichever is true.
