# 3D realism pass (Kenney models kept)

Limit: each Kenney GLB has one material (`colormap`, one atlas), so glass/chrome cannot be split by material name. Only `body` and `wheel-*` are separate meshes.

## Done (checked on emulator-5558)
1. Tone mapping ACESFilmic + sRGB output: `CarLook.tsx`. Visible: less flat colour, softer highlights.
2. PMREM RoomEnvironment (no HDR download), `scene.environmentIntensity` 0.6, ambient light cut 1 -> 0.35. Works under expo-gl, no warnings seen.
3. `carMaterials.ts`: `classifyPart` (names only: wheel/tyre -> wheel, glass/window -> glass, chrome/bumper/trim -> chrome, else body), per-class metalness/roughness (body 0.6/0.35, tyre 0/0.9, chrome 1/0.15, glass 0/0.08), colormap kept. Model-agnostic: a GLB with such material names gets those classes with no code change.
4. Contact shadow: `ContactShadow` in `CarLook.tsx`, radial-alpha `DataTexture` (no canvas), plane under the car inside the car group, hidden in the ghost look.
5. Clearcoat: not done (cut for time). Transmission: skipped on purpose.

## Bonnet
- Body is split in two passes with `onBeforeCompile`: the opaque pass discards fragments inside a box, a clone pass draws only that box at 25% alpha, `depthWrite` off, 60% alpha in a 0.03 band at the box edge so the outline reads.
- Box (`hoodBox`): from the hotspots: x = bay parts +-0.12, y from lowest bay part -0.14 up, z from the wipers hotspot to the car's front.
- `hoodOpen` 0..1 (prop, default: 1 while engine/filters/battery is selected), damped in `useFrame` (snaps with reduced motion). At 1 the ghost pass is hidden: bonnet fully gone.

## Looks (`look` prop on CarView3D/CarScene, `?look=A|B|C` on dev-3d)
- A realistic: above.
- B ghost: body shell 18% opacity, cool grey, `EdgesGeometry` threshold 30 degrees dark lines; wheels and parts solid.
- C clay: body and wheels matte grey (`#a4a5ab`, no map), contact shadow, bonnet ghosted. State colours stay on markers and wheel glow.

Screenshots: `~/agent-trash/autofixer-build/look-{A,B,C}-{overview,engine}.png`, `real-<body>-{before,after}.png`.

## Not done
- Frame cost not measured (no FPS counter added).
- Clearcoat.
