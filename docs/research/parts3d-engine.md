# 3D models for engine/maintenance parts (Kenney style)

Method: Poly Pizza search pages + model pages read via HTTP GET (no downloads). Poly Pizza pages do not show triangle count or file size; check after download (Quaternius models are typically 0.3-3k tris, a few KB to ~100 KB GLB). Web search (CGTrader/TurboSquid/Sketchfab) found only paid or non-CC0 parts models; nothing usable. Sketchfab/OpenGameArt were not scanned in depth (Sketchfab needs JS and login to download).

## Key finding
No CC0 pack covers the service parts (filters, spark plug, belt, wiper, bulb). Kenney Car Kit and Quaternius cars contain no engine parts. Best plan: use Quaternius CC0 props for battery and bottles, and build the rest from three.js primitives in the car's flat palette (guaranteed style match, ~0 KB).

## Candidates found
| Part | Model | Author | Licence | Format | Size / tris | Style fit | URL |
|---|---|---|---|---|---|---|---|
| Battery (generic) | Battery | Quaternius | CC0 ("Public Domain (CC0)") | FBX/GLTF | not shown | 4 (but likely an AA/cell battery, verify) | https://poly.pizza/m/MYa3uWdwPU |
| Battery (generic) | Battery (2nd) | Quaternius | CC0 (assumed, same author, verify) | FBX/GLTF | not shown | 4 | https://poly.pizza/m/OOvs45iGQg |
| 12 V car battery | Car Battery | J-Toastie | CC BY 3.0 | FBX/GLTF | not shown | unknown, check preview | https://poly.pizza/m/hLVNyFYOOX |
| Bottle (oil / coolant / brake fluid) | Bottle | Quaternius | CC0 | FBX/GLTF | not shown | 4 | https://poly.pizza/m/FAHsHFXfTf |
| Bottle | Bottle / Bottle / Bottles | Quaternius | CC0 (verify) | FBX/GLTF | not shown | 4 | https://poly.pizza/m/Pc8dM9Ja4V , https://poly.pizza/m/SU28ptta34 , https://poly.pizza/m/UpU7H3QbAR |
| Spark plug | Spark plug | Poly by Google (via Poly Pizza, dook) | CC BY 3.0 | OBJ/GLTF | not shown | 2 (Google Poly scans/blocks, textured, uneven) | https://poly.pizza/m/b5AlUtUp75O |
| Headlight bulb | Light bulb (several) | Poly by Google, jeremy, others | mostly CC BY 3.0 (verify per page) | GLTF | not shown | 2-3 | https://poly.pizza/m/eKaX3HRxj58 , https://poly.pizza/m/6ssvUix7Ycr |

Attribution text for CC BY items (exact wording to use in a CREDITS/README):
- Car Battery: "Car Battery" by J-Toastie, licensed CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), via Poly Pizza https://poly.pizza/m/hLVNyFYOOX
- Spark plug: "Spark plug" by Poly by Google, licensed CC BY 3.0, via Poly Pizza https://poly.pizza/m/b5AlUtUp75O

Not found on Poly Pizza (searches: oil, filter, wiper): oil can, oil filter, air filter, cabin filter, fuel filter, timing belt, wiper blade. Only "Oil Drum" (Zsky, https://poly.pizza/m/TLsXd9efLC) and "Oil Barrels" (https://poly.pizza/m/cSXe7zbSSAL) exist - wrong shape.

## Build from primitives (recommended, all flat colours, reuse the atlas palette)
- 12 V battery: BoxGeometry 1.0 x 0.6 x 0.55 body (dark grey/blue), thin lighter lid box on top, two CylinderGeometry(0.05,0.05,0.06) terminals (red + black) on one end, optional small handle = TorusGeometry half.
- Oil bottle/can: LatheGeometry profile [(0,0),(.3,0),(.32,.05),(.32,.6),(.2,.8),(.12,.85),(.12,1)] + small cylinder cap (yellow/orange), flat label = thin curved CylinderGeometry band in white.
- Coolant / brake-fluid bottle: same lathe, different colour (green/blue coolant, yellow/white brake), tall cap cylinder.
- Oil filter: CylinderGeometry(0.4,0.4,0.9,12) body (blue/orange) + short wider ring cylinder at base (0.45, 0.08) + small central cylinder on top.
- Air filter (panel): BoxGeometry 1.2 x 0.15 x 0.9 with an outer darker frame (second box) - or pleats = 8 thin boxes in a row.
- Cabin filter: same as air filter, thinner, light green/white pleats.
- Fuel filter: CylinderGeometry(0.2,0.2,0.8,10) metallic grey + two small cylinders (hose nipples) on the ends along the X axis.
- Spark plug: stack of 3 cylinders (white ceramic r .12 h .7; hex nut r .18 h .15 with 6 segments; thin metal thread r .09 h .3) + tiny top terminal cylinder.
- Timing/aux belt: TorusGeometry(0.6,0.07,6,24) squashed to an oval (scale x 1.6) in black; optional flat ring = RingGeometry extruded (ExtrudeGeometry) for a ribbed look.
- Wiper blade: thin BoxGeometry 2.0 x 0.05 x 0.08 (black rubber) + slightly arched thin arm = 2 boxes in a shallow V, or a TubeGeometry along a small curve.
- Headlight bulb: SphereGeometry(0.25,10,8) (glass, light yellow, emissive) + CylinderGeometry(0.15,0.15,0.25) base (silver) + 2 thin contact boxes.

## Recommendation per part
1. Battery: primitives (or J-Toastie CC BY 3.0 after previewing it; needs credits).
2. Oil bottle: Quaternius Bottle (CC0) recoloured, or lathe.
3. Coolant / brake fluid: same Quaternius bottle with a different material colour, or lathe.
4. Oil / air / cabin / fuel filter, spark plug, belt, wiper, bulb: primitives. Poly by Google spark plug and bulbs need CC BY credits and will not match Kenney's style.

Next step if more sourcing is wanted: open https://poly.pizza (filter Licence = CC0), https://quaternius.com, https://kenney.nl/assets, and Sketchfab with the license=cc0 filter in a real browser; none of them returned engine-part packs in text search.
