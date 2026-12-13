# 3D parts research: wheel group (brake pads, disc, caliper, tyre, shock absorber, coil spring)

Method: HTTP GET of Poly Pizza / Kenney pages only, no downloads. Poly Pizza pages do not show triangle count or file size (check on download). Sketchfab search is JS-rendered and could not be read; not verified.

## Findings per part

| Part | Best candidate | Author | Licence | Format | Style fit (1-5) |
|---|---|---|---|---|---|
| Tyre / wheel | Quaternius "Wheel" https://poly.pizza/m/UQg9S2RE0x | Quaternius | CC0 | FBX, glTF | 4 |
| Tyre (alt) | Quaternius "Tires" https://poly.pizza/m/mmq7GmG1AK | Quaternius | CC0 | FBX, glTF | 4 (tagged clutter, likely a tyre stack) |
| Tyre (alt) | Zsky "Wheel" https://poly.pizza/m/twXLXd5asR; Jarlan Perez "Vehicle Tire" https://poly.pizza/m/2SNngBhunHZ; Rick Companje "Wheel with tyre" https://poly.pizza/m/6otpdH7nUSj | various | not checked | GLB on Poly Pizza | ? |
| Tyre (best of all) | Kenney Car Kit wheel meshes https://www.kenney.nl/assets/car-kit | Kenney | CC0 | GLB/FBX/OBJ | 5 (same pack as the car; page does not list wheel variants, check inside the zip) |
| Coil spring | Quaternius "Spring" https://poly.pizza/m/vKySckBbyb | Quaternius (credit dook) | CC0 | FBX, glTF | 3 (platformer bounce spring, animated; may not read as a suspension coil) |
| Brake disc | NONE found | | | | |
| Brake caliper | NONE found | | | | |
| Brake pads | NONE found | | | | |
| Shock absorber | NONE found | | | | |

Poly Pizza searches "brake" returned only gear, stop sign etc. Web search found only paid CGTrader / Fab / itch.io packs (e.g. Low Poly Wheel Pack Vol.1 by designersoup, includes disc + caliper, paid, licence not stated). Not usable for a public repo.

Attribution: all CC0, none required. (Credit anyway: "Quaternius, CC0" / "Kenney, CC0".)

## Recommendation: build from three.js primitives (style-consistent, ~0 KB)
Use one flat-colour MeshStandardMaterial per part, low segment counts (12-16), flatShading.
- Tyre: TorusGeometry(R, tube, 8, 16) dark grey + CylinderGeometry rim (r=0.6R, 8-spoke look via 5-6 radial segments) light grey; or use the Kenney Car Kit wheel mesh.
- Brake disc: CylinderGeometry(R, R, 0.08R, 24) + small hub CylinderGeometry(0.35R, 0.35R, 0.2R, 12) with 5 tiny cylinder bolt holes (or skip); grey metal.
- Brake caliper: BoxGeometry(0.35R, 0.5R, 0.2R) bent over the disc edge (a box straddling the disc rim, offset to its edge) in red/orange.
- Brake pads: two thin BoxGeometry(0.4R, 0.3R, 0.05R) slabs with a 0.1R gap, dark friction colour + grey backing plate.
- Shock absorber: CylinderGeometry(0.08, 0.08, 1) body + thinner rod CylinderGeometry(0.04, 0.04, 0.6) on top + two small torus eyes at the ends.
- Coil spring: TubeGeometry along a helix CatmullRomCurve3 (5 turns, 10 points per turn, tube radius 0.04, 6 radial segments); often wrapped around the shock absorber.

## Verdict
No single consistent pack covers the brake/suspension parts. Take tyre from Kenney Car Kit (or Quaternius Wheel), build the rest from primitives in the Kenney palette; optionally verify Sketchfab manually (CC0/CC-BY, downloadable, "brake disc low poly").
