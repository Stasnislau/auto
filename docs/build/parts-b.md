# parts-b progress

- Engineer project: /Users/stanislauryzhkou/Programming/LifeTools/engineer/projects/autofixer-parts-b (model.py selects part via --set part=0..5; export.py builds all six, bakes Y-up/scale/centre, writes GLBs).
- eng GLB is already Y-up; no rotation applied. Longest side = 1.0, centred, transforms baked into geometry.
- eng GLB has no materials; meshes named by sub-part (colour by name in app).
- Built with --allow-interference (sub-parts overlap by design).
- Previews: /Users/stanislauryzhkou/agent-trash/autofixer-parts/*.png, montage-b.png (PIL painter's render, minor sort artefacts only).

| part | tris | KB | meshes |
|---|---|---|---|
| battery-12v | 1052 | 20 | case, lid, handle, terminal_pos, terminal_neg |
| engine-oil-service | 2556 | 57 | case, handle, accent, metal, rubber |
| timing-belt-kit | 2812 | 54 | rubber, metal, metal_b, accent |
| air-filter | 460 | 11 | frame, paper |
| cabin-filter | 492 | 12 | frame, paper |
| fuel-filter | 2516 | 53 | metal, accent |
