# 3D car model and stack for the home screen

Started: Sun Dec 13 19:27:43 CET 2026
Finished: Sun Dec 13 19:31:49 CET 2026

Scope (updated by the user mid-task): no model per exact car. One generic model per body type (hatchback, estate, sedan, SUV, van, pickup); each car in the local JSON maps to a body type. Minimum for the demo: the 3 body types the 3 demo cars need. Nothing was downloaded. Everything below comes from pages, the GitHub API and npm metadata; items marked **(verify)** need a look at the real file after the user approves a download.

## 1. Model family

### 1.1 Recommendation: Kenney Car Kit 2.0 (one family, CC0)

- Page: https://www.kenney.nl/assets/car-kit (also https://kenney-assets.itch.io/car-kit). Author: Kenney. Licence: CC0 1.0, no attribution needed (a credit line in the README is still polite). Released 2024-05-01 as v2.0, "completely remade".
- Zip: 3.4 MB (itch.io). Formats: glTF/GLB, FBX, OBJ. One zip, one style, one scale, one palette texture, so every body type shares the same look.
- GLB file sizes, read from a public repo that contains the unmodified GLB folder (https://github.com/VriskaSekret/car_game/tree/HEAD/assets/GLB%20format): sedan 172 KB, sedan-sports 178 KB, hatchback-sports 198 KB, suv 208 KB, suv-luxury 176 KB, van 176 KB, taxi 176 KB, police 195 KB, truck 176 KB, delivery 240 KB, ambulance 234 KB, plus wheel-default 27 KB / wheel-dark 29 KB / wheel-racing 29 KB / wheel-truck 34 KB.
- Triangle count: not published anywhere I could reach. Estimate 3 to 7k triangles per car from the file sizes **(verify)**. That is fine for an emulator: one mesh per wheel plus one body, one shared texture.
- Node names (from Kenney's own Godot starter kit README and a third-party Blender script that imports the kit): a node `body`, and four wheel nodes `wheel-front-left`, `wheel-front-right`, `wheel-back-left`, `wheel-back-right`. Wheels are separate nodes you can pick and tint. Doors, hood, trunk and lights are NOT separate (the body is one mesh with a palette texture; the Blender script has to cut them out). So engine, battery, filters, lights, wipers, timing belt, shocks need hotspots (section 1.4). Axes, scale and facing direction **(verify)**; normalise at load (centre the Box3, scale to 1 unit long).
- Look: flat-shaded, rounded low-poly, saturated palette, no interior detail. Reads well small, matches a light UI. Tint the body to brand orange #EA580C or navy #1B2431 by editing the palette texture colour or by replacing the body material colour (it is one material).

Body type coverage in Kenney Car Kit 2.0 (file names from the repo above):

| Body type | Kenney file | Status |
|---|---|---|
| Hatchback | `hatchback-sports.glb` | OK (sporty, but the right silhouette) |
| Sedan | `sedan.glb` (also `sedan-sports`, `taxi`, `police`) | OK |
| SUV | `suv.glb` (also `suv-luxury`) | OK |
| Van | `van.glb` (also `delivery`) | OK |
| Estate (kombi) | none | GAP |
| Pickup | none (`truck`, `truck-flat` are trucks) | GAP |

Estate options, best first: (a) use `suv.glb` as the stand-in for estate in the demo and label it by the car's own body type in the data (roofline runs to the rear, closest silhouette), (b) a 10-minute Blender edit of `sedan.glb` (extend the roof to the tail, keep the node names), (c) a Quaternius model (below), mixed style. Pickup is nice-to-have: skip it, or use the Quaternius pickup. Recommendation for the demo: Octavia III estate -> `suv` (a), Golf VII -> `hatchback`, Corolla E210 -> `sedan` (the E210 is sold as a sedan and a hatch/estate in Poland; confirm which with the data agent).

### 1.2 Other candidates (all checked on their Poly Pizza / vendor pages)

| # | Model | Author | Licence | Format | Separate parts | Notes |
|---|---|---|---|---|---|---|
| 2 | Quaternius "Cars Pack", 8 cars: https://quaternius.com/packs/cars.html | Quaternius | CC0 | FBX, OBJ, Blend (no glTF in the pack; individual cars are on Poly Pizza as glTF) | **(verify)** | Not textured, flat colours. Good fallback family for pickup/estate, style slightly different from Kenney. |
| 3 | "Pickup Truck" https://poly.pizza/m/qn4grQgHm8 | Quaternius | CC0 (Public Domain) | glTF via Poly Pizza | **(verify)** | Tagged classic car; only pickup found in a CC0 low-poly style. |
| 4 | "SUV" https://poly.pizza/m/xsMtZhBkxL, "Car" https://poly.pizza/m/unqqkULtRU | Quaternius | CC0 | glTF | **(verify)** | Both are tagged Sedan. |
| 5 | "Car Hatchback" https://poly.pizza/m/BG0KAhmGDt | Kay Lousberg | CC0 | glTF | **(verify)** | Single model, no family around it. |
| 6 | "Car", "Van", "Convertible" https://poly.pizza/m/75h3mi6uHuC | Poly by Google | CC BY 3.0 (attribution required: author "Poly by Google", link to licence) | OBJ/glTF | **(verify)** | Old (2017) family. Attribution needed, so only if CC0 ones fail. |

Poly Pizza pages do not show triangle count or size for any of these; read them from the file after download. I did not find a CC0 or CC-BY estate with named parts on Sketchfab through search (the hits were paid CGTrader or unclear licence); I did not log in to Sketchfab, so a manual Sketchfab pass with the "Downloadable" and "CC0" filters is still open.

### 1.3 One shared format for all body types

Kenney gives consistent node names, so one TypeScript table covers every body type. Coordinates are in "normalised model space": after load, centre the model on the origin, scale so the body length is 1, ground at y = 0, car faces +Z **(verify the facing after loading, flip `facing` if wrong)**.

```ts
type PartId =
  | 'tyres' | 'brakes' | 'engineOil' | 'battery' | 'filters' | 'wipers'
  | 'lights' | 'shockAbsorbers' | 'timingBelt';

type BodyTypeId = 'hatchback' | 'estate' | 'sedan' | 'suv' | 'van' | 'pickup';
type Vec3 = [number, number, number];

interface CameraPreset {
  position: Vec3;   // camera position, normalised model space
  target: Vec3;     // look-at point
  fov?: number;
}

interface BodyTypeSpec {
  modelAsset: number;                    // require('../assets/models/hatchback-sports.glb')
  facing: 1 | -1;                        // flips Z if the model faces the other way
  bodyNode: 'body';                      // mesh tinted per state when a part is the body
  wheelNodes: ['wheel-front-left', 'wheel-front-right', 'wheel-back-left', 'wheel-back-right'];
  // Parts backed by a real mesh: node names. Parts without a mesh: a hotspot only.
  meshParts: Partial<Record<PartId, string[]>>;
  hotspots: Record<PartId, Vec3>;        // marker + invisible tap target, one per part
  camera: { overview: CameraPreset; parts: Partial<Record<PartId, CameraPreset>> };
}

const BODY_TYPES: Record<BodyTypeId, BodyTypeSpec> = { /* one entry per body type */ };

// In cars.json: { "id": "octavia-3", "bodyType": "estate", ... }
```

Because all Kenney cars share one grid of wheel positions style, the hotspots of a new body type start as a copy of an existing one and get nudged. Add a dev-only helper: tap anywhere on the car, print the hit point in normalised coordinates, paste it into `hotspots`. Camera presets default to "orbit radius 1.6, aimed at the hotspot" computed from the hotspot, so only overrides need to be written.

### 1.4 Making parts without meshes selectable

| Part | Backed by | How |
|---|---|---|
| Tyres | `wheel-*` nodes (all four) | Pick the wheel; tint tyre material. |
| Brakes | `wheel-*` nodes | Hotspot sphere just inboard of the wheel, tap target separate from the tyre; highlight with a ring mesh around the hub. |
| Shock absorbers | hotspot | Sphere above the wheel arch (front axle, rear axle). |
| Engine / oil | hotspot | Front, inside hood volume. |
| Timing belt | hotspot | Front-of-engine position, slightly lower than engine hotspot. |
| Battery | hotspot | Engine bay corner. |
| Filters (air, cabin, fuel) | hotspot | Engine bay. |
| Wipers | hotspot | Base of the windscreen. |
| Lights | hotspot | Headlight corner (and tail light on the camera preset for rear). |

Options compared:

1. **Invisible hotspot spheres plus visible 2D markers (recommended).** Each part has a transparent sphere (about 0.06 units) as the tap target, and a pulsing ring/dot drawn in 3D (small `Sprite` or ring mesh). Robust, works on every body type with a different coordinate set, no model editing. A screen-space label can be placed by projecting the hotspot to 2D each frame and driving a Reanimated shared value for an RN overlay (Montserrat label, brand colours). Downside: hotspots inside a closed body are not "really" there, but the marker reads as a callout, which is the standard pattern for this UI.
2. **X-ray body plus primitive parts inside** (box battery, cylinder engine, torus belt). Visually richer, more work per body type, and the primitives need re-fitting for every body type and mean more draw calls. Good stretch goal for the one hero car; not for the demo.
3. **Wheel meshes standing in for brakes and tyres.** Use for tyres and brakes only; always combined with option 1.

Pick option 1, and add a "ghost" translucent body toggle (set the body material to opacity 0.25 while a hidden part is selected) as an inexpensive step toward option 2.

State tint on the markers: just installed (green or navy ring), OK (muted green), due soon (amber), needs replacement (orange #EA580C), overdue (red). Keep the car body neutral so the colour carries meaning; do not paint the whole body.

## 2. 3D stack on Expo SDK 58

Facts used: Expo SDK 58 bundles `expo-gl ~58.0.4`, `expo-asset ~58.0.21`, `expo-file-system ~58.0.18`, `react-native-reanimated 4.7.1`, `react-native-worklets 0.13.0`, `react-native-gesture-handler ~3.3.0` (raw.githubusercontent.com/expo/expo sdk-58 `bundledNativeModules.json`). npm latest: `three 0.187.0`, `@types/three 0.187.0`, `@react-three/fiber 9.8.2` (peer: react >=19 <19.4, react-native >=0.78, expo-gl, expo-asset, expo-file-system), `@react-three/drei 10.7.9`, `expo-three 8.0.0` (peer `three ^0.166.0`), `react-native-filament 1.11.0` (last release 2026-05-27).

| Stack | Expo Go | New Arch / Android emulator | GLB loading | Picking | Verdict |
|---|---|---|---|---|---|
| **expo-gl + three + @react-three/fiber/native (+ drei/native `useGLTF`)** | Yes. `expo-gl` is part of Expo Go, no native code of your own. Docs: https://docs.expo.dev/versions/latest/sdk/gl-view/ . | Expo Go supports only the New Architecture and SDK 55+ cannot disable it, so this is the default path. r3f issues report GLB working on Android emulator and physical device (#3528 says it works on Android while failing on iOS in one repro). expo-gl renders through the GL thread; emulator speed depends on host GPU acceleration ("Hardware - GLES 2.0" in the AVD). | `metro.config.js`: add `glb` to `assetExts` (extend the Expo default array, do not replace it as the r3f docs snippet does, or PNG and fonts break). Then `useGLTF(require('./x.glb'))` or `useLoader(GLTFLoader, require(...))`; r3f native's loader goes through expo-asset and expo-file-system. Needs r3f >= 9.4.2 (fixes "Cannot read property 'Base64' of undefined", issue #3583). | r3f native event system: `onClick` / `onPointerDown` on meshes, raycast against meshes. Works with invisible hotspots. | **Recommended** |
| react-native-filament | No, custom native code, dev build only. | **Broken on RN 0.88**: margelo/react-native-filament issue #362 (open, 2026-12-07): iOS does not compile (RCTCxxBridge removed), Android and JS use removed APIs (InteractionManager). Last release May 2026. | `glb` in metro assetExts, `.glb` only. | Own API, no mesh raycasting out of the box. | Reject for SDK 58 |
| expo-three | Yes (expo-gl). | Peer pin `three ^0.166.0`, and r3f native already covers what it does. | Own `loadAsync`. | None, manual. | Skip |
| WebView + three.js / `<model-viewer>` | Yes (react-native-webview is in Expo Go). | WebGL runs in Chrome's WebView on the emulator (usually fine, same host GPU question). | Needs the GLB served: base64 into the page, or `file://` with allowing file access, or a localhost server. Fiddly in Expo Go. | model-viewer hotspots (`slot="hotspot-x"` with `data-position`), `camera-orbit`, `camera-target`; tap -> `postMessage`. Little code, but the highlight is limited and RN <-> web messaging adds latency; overlay UI cannot share Reanimated values. | **Fallback 1** |
| Skia 2.5D fake (8 to 12 pre-rendered angles or one SVG car with layered parts) | Yes (Skia `2.14.0` bundled). | Cheapest, 60 fps everywhere. | PNG/SVG, no GLB. | Hit regions from SVG paths or polygons, no 3D. | **Fallback 2**, guaranteed to ship |

Known risks for the recommended stack (all checked in GitHub issues):

- **expo-gl WebGL2 `instanceof` bug (expo/expo#51543):** since expo-gl 57, a WebGL2 context was also `instanceof WebGLRenderingContext`, so three r163+ throws "WebGL 1 is not supported" at renderer creation, fatal in release. Fixed in PR #51572, shipped in **expo-gl 58.0.4** (published 2026-12-10). The JS package fixes nothing if the C++ in the Expo Go app binary is older, so if the canvas throws that error in Expo Go, use the issue's workaround (hide `WebGLRenderingContext` while `new THREE.WebGLRenderer` runs) or switch to a dev build (`npx expo run:android`), which compiles the fixed expo-gl. This is the first thing to test.
- **Release build crash with R8 (expo/expo#51948)** is closed, only matters if the user ships an APK.
- Unmounting a GLView on Android had a hang (expo/expo#53536, closed). Do not mount and unmount the canvas on tab switch; keep it mounted.
- r3f `<Canvas>` on native: pass `frameloop="demand"` and call `invalidate()` only when the camera moves or state changes, so an idle home screen costs nothing on the emulator.
- Do not use `three/webgpu` (r3f issue #3528).
- Use few lights: one `ambientLight` plus one `directionalLight`; no shadows, no environment HDRs, no `Environment` from drei (network fetch). `gl={{ antialias: true }}` is fine; `dpr={[1, 1.5]}`.

### Recommended install (verify the 20-minute check below before building on it)

```bash
npx expo install expo-gl expo-asset expo-file-system react-native-reanimated react-native-worklets react-native-gesture-handler
npm install three@0.187.0 @react-three/fiber@9.8.2 @react-three/drei@10.7.9
npm install -D @types/three@0.187.0
```

`metro.config.js`:

```js
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('glb');
module.exports = config;
```

Import from `@react-three/fiber/native` and `@react-three/drei/native`, never from the web entries.

### The 20-minute fallback plan

Minute 0 to 10: blank `<Canvas>` with a spinning box, then `useGLTF(require('sedan.glb'))` on the emulator in Expo Go. Minute 10 to 20: tap on a wheel node logs its name; a pan drag rotates. If any of these fails:

1. Error is "WebGL 1 is not supported": apply the instanceof workaround, or run a dev build (`npx expo run:android`), same code, no other changes.
2. Canvas renders but GLB fails to load or the app is slower than 20 fps on the emulator: switch to **`<model-viewer>` in a WebView** (fallback 1, about 1 hour), hotspot ids stay identical, only the renderer changes behind the same `<CarModel3D>` props.
3. WebView also fails: **Skia / SVG 2.5D** (fallback 2). The component props stay the same, so the screen code does not change.

Keep the `<CarModel3D carId selectedPartId onSelectPart partStates />` interface renderer-agnostic so the swap is local.

## 3. Component sketch (TypeScript)

Not compiled. Names follow the types in 1.3. Gesture Handler 3 hook API as described in motion.md; shared values are read on the JS thread inside `useFrame` **(verify no strict-mode warning in Reanimated 4.7.1; if it warns, copy the value through a `useAnimatedReaction` into a ref)**.

```tsx
import { Canvas, useFrame, useThree } from '@react-three/fiber/native';
import { useGLTF } from '@react-three/drei/native';
import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

type PartState = 'justInstalled' | 'ok' | 'dueSoon' | 'needsReplacement' | 'overdue';
type PartStates = Partial<Record<PartId, PartState>>;

const STATE_COLOR: Record<PartState, string> = {
  justInstalled: '#1B2431',
  ok: '#16A34A',
  dueSoon: '#F59E0B',
  needsReplacement: '#EA580C',
  overdue: '#DC2626',
};

interface Props {
  carId: string;
  selectedPartId: PartId | null;
  onSelectPart: (id: PartId) => void;
  partStates: PartStates;
}

export function CarModel3D({ carId, selectedPartId, onSelectPart, partStates }: Props) {
  const spec = BODY_TYPES[CARS[carId].bodyType];       // cars.json -> body type
  const yaw = useSharedValue(0);                       // drag-to-orbit angle (radians)

  const pan = usePanGesture({
    onUpdate: (e) => { yaw.value -= e.changeX * 0.01; },
  });

  return (
    <GestureDetector gesture={pan}>
      <Canvas frameloop="always" dpr={[1, 1.5]} camera={{ fov: 35, position: spec.camera.overview.position }}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[2, 4, 3]} intensity={1.4} />
        <Suspense fallback={null}>
          <Car spec={spec} yaw={yaw} selectedPartId={selectedPartId}
               partStates={partStates} onSelectPart={onSelectPart} />
        </Suspense>
        <CameraRig spec={spec} selectedPartId={selectedPartId} yaw={yaw} />
      </Canvas>
    </GestureDetector>
  );
}

function Car({ spec, yaw, selectedPartId, partStates, onSelectPart }:
  { spec: BodyTypeSpec; yaw: SharedValue<number> } & Omit<Props, 'carId'>) {
  const { scene } = useGLTF(spec.modelAsset);
  const root = useRef<THREE.Group>(null);

  // Normalise once: centre, scale to length 1, ground at y = 0; clone materials so tints do not leak.
  const model = useMemo(() => {
    const m = scene.clone(true);
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    m.position.sub(centre).setY(-box.min.y + centre.y);
    const wrapper = new THREE.Group();
    wrapper.add(m);
    wrapper.scale.setScalar(1 / Math.max(size.x, size.z));
    wrapper.scale.z *= spec.facing;
    m.traverse((o) => {
      if (o instanceof THREE.Mesh) o.material = (o.material as THREE.Material).clone();
    });
    return wrapper;
  }, [scene, spec]);

  // meshPart (node name list) -> PartId, built from the spec
  const nodeToPart = useMemo(() => {
    const map = new Map<string, PartId>();
    for (const [part, nodes] of Object.entries(spec.meshParts) as [PartId, string[]][])
      nodes.forEach((n) => map.set(n, part));
    return map;
  }, [spec]);

  useFrame(() => { if (root.current) root.current.rotation.y = yaw.value; });

  // Tint mesh-backed parts by state; selected part gets an emissive boost.
  useFrame(() => {
    model.traverse((o) => {
      const part = nodeToPart.get(o.name);
      if (!part || !(o instanceof THREE.Mesh)) return;
      const mat = o.material as THREE.MeshStandardMaterial;
      const state = partStates[part];
      mat.emissive.set(state ? STATE_COLOR[state] : '#000000');
      mat.emissiveIntensity = part === selectedPartId ? 0.9 : state ? 0.25 : 0;
    });
  });

  return (
    <group ref={root}>
      <primitive
        object={model}
        onClick={(e: { stopPropagation(): void; object: THREE.Object3D }) => {
          const part = nodeToPart.get(e.object.name);
          if (part) { e.stopPropagation(); onSelectPart(part); }
        }}
      />
      {(Object.entries(spec.hotspots) as [PartId, Vec3][]).map(([part, pos]) => {
        const state = partStates[part];
        const selected = part === selectedPartId;
        return (
          <mesh key={part} position={pos} onClick={(e) => { e.stopPropagation(); onSelectPart(part); }}>
            <sphereGeometry args={[selected ? 0.05 : 0.035, 16, 16]} />
            <meshBasicMaterial color={state ? STATE_COLOR[state] : '#94A3B8'}
                               transparent opacity={selected ? 1 : 0.85} />
          </mesh>
        );
      })}
    </group>
  );
}

// Eases the camera towards the selected part's preset (or the overview), damped, no Reanimated needed.
function CameraRig({ spec, selectedPartId }: { spec: BodyTypeSpec; selectedPartId: PartId | null; yaw: SharedValue<number> }) {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(...spec.camera.overview.target));
  useFrame((_, dt) => {
    const p = (selectedPartId && spec.camera.parts[selectedPartId]) || spec.camera.overview;
    const goal = new THREE.Vector3(...p.position);
    const target = new THREE.Vector3(...p.target);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, goal.x, 6, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, goal.y, 6, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, goal.z, 6, dt);
    look.current.lerp(target, 1 - Math.exp(-6 * dt));
    camera.lookAt(look.current);
  });
  return null;
}
```

Notes on the sketch:
- With drag-to-orbit the camera presets are in car space, so rotate the car group (as above) rather than the camera, and a part focus should also ease `yaw` back to 0 (add `yaw.value = withTiming(0)` on selection) or the preset will point at the wrong side. A part tap while rotated is still correct because hotspots live inside the rotating group.
- A visible state ring for each hotspot (instead of only a sphere) and a screen-space label overlay come after the first end-to-end run.
- If r3f touch events conflict with the Gesture Handler pan on Android (taps swallowed), add a `Gesture.Tap`/`useTapGesture` and do the raycast manually with `THREE.Raycaster` against the hotspot meshes plus the wheel nodes; that is deterministic and independent of r3f's event system.
- `frameloop="always"` is for the first run; switch to `"demand"` plus `invalidate()` on camera change after it works.

## 4. Open items for the user

1. Approve downloading Kenney Car Kit 2.0 (3.4 MB zip from https://kenney-assets.itch.io/car-kit) to read the real node names, axes, scale and triangle counts, and to pick the GLBs for the demo.
2. Decide the estate stand-in (SUV GLB, quick Blender edit of the sedan, or the Quaternius model).
3. Pickup: skip for the demo, or approve a second CC0 download from Quaternius via Poly Pizza (https://poly.pizza/m/qn4grQgHm8).
4. The Corolla E210 body type (sedan or hatchback in the data) is for the data agent to confirm.
