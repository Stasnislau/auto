# 3D: SUV (Toyota C-HR 1.8 Hybrid, chr-18h)

Model `assets/models/suv.glb`, world space (body node translation y=0.2 applied).
Extents: x +-0.75, y 0..1.3, z -1.2..1.35. Front wheels at z 0.76 (hub x 0.3, outer face x 0.6), rear z -0.56.
`wheel-back` (spare, child of body, at z about -1.05) is ignored for picking and tinting.

Measured by ray casts on the body mesh: bonnet top y=0.80 for z 0.7..1.2; windscreen base at z about 0.68-0.7, glass rises to y 0.99 at z 0.5; roof y 1.3.

| zone | position | where |
|---|---|---|
| engine | 0, 0.83, 0.95 | bonnet centre |
| filters | 0.4, 0.83, 0.95 | bonnet, left of engine |
| battery | -0.4, 0.83, 0.95 | bonnet, right of engine (marker only) |
| wipers | 0, 0.86, 0.68 | windscreen base |
| brakes | 0.64, 0.3, 0.76 | front-left hub, outer face (wheel outer x=0.6) |
| suspension | 0.62, 0.68, 0.76 | above front-left tyre, arch |
| wheelFocus | 0.5, 0.3, 0.76 | front-left hub |
| overview | pos 4.0, 3.2, 6.9; target 0, 0.6, 0.1; fov 35 | front-left three-quarter, fits whole car at portrait aspect about 0.55 |

README note: the 12 V battery of a hybrid C-HR is in the luggage compartment (right side, under the boot floor), not under the bonnet. The marker on the bonnet is a UI placeholder.

Verification: orthographic projections in ~/agent-trash/autofixer-3d/suv/proj-{side,top,front}.png (scripts there). Dev route `dev-3d` not found in src; emulator check skipped. Tune on device.
Data check: all 11 chr-18h part specs map to zones engine, filters, brakes, battery, wipers, wheels, suspension; every zone has a hotspot or is wheels. Nothing odd.
