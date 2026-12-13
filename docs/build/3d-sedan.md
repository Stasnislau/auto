# 3D sedan (Octavia III liftback, `sedan.glb`)

Measured from the GLB (scripts and projections in ~/agent-trash/autofixer-3d/sedan/). Front-left = +x, front = +z.

- Body bounds x ±0.75, y 0.15–1.30, z −1.30–1.25. Front wheels centre (±0.3 node + wheel) z 0.66, outer tyre face x 0.60, hub recess x 0.55.
- Bonnet top: y = 0.79 at z 0.6, falling 0.17 per metre to 0.71 at z 1.1; flat across |x| < 0.55. Windscreen base at z ~0.58, y ~0.80. Fender flare lip: x 0.65 at y 0.60–0.68.
- Anchors sit 0.03–0.05 outside the surface. Ray from the overview camera to every anchor: first hit is the target surface, no occlusion.
- Battery is front-left of the engine bay (+x), filters opposite (−x): from memory of the real Octavia III, not checked against a manual. Battery has no part on this car, so no marker renders.
- Overview camera az 30 deg, elevation 25, distance 7, target [0, 0.5, 0]. Whole car fits horizontally for canvas aspect >= 0.6 (w/h); at 0.46 it clips ~0.2 NDC on the left. Tune on device.
- Offline projections: proj-side/top/front.png.

Data check (oct3-20tdi): 12 part specs, all with an installed part; zones used: brakes 3, engine 2, filters 3, suspension 1, wipers 1, wheels 1. Battery zone: no part (expected, per decisions). No oddities.
