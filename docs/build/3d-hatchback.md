# 3D hatchback (hatchback-sports.glb, Golf VII demo)

Geometry (parsed with python3 -I, scripts in ~/agent-trash/autofixer-3d/hatchback/): body z -1.45..1.40, x +-0.65, y 0.15..1.10; wheel nodes at x +-0.3 (mesh spans 0.25..0.6), z +-0.81, y 0.3, radius 0.3. Front-left = +X.
Ray casts on body triangles: bonnet top y=0.63 (z 1.2) .. 0.79 (z 0.6), flat across x; windscreen base z~0.58 y~0.80; shoulder side x=0.65.

Anchors (about 0.06 above the surface, not inside it):
- engine [0,0.76,0.95] bonnet centre
- battery [0.3,...] car-left (real Golf VII: battery on the left of the bay); filters [-0.3,...] car-right (air box). Siblings put filters on +X, battery on -X: the battery side is car-specific here.
- wipers [0,0.86,0.6] windscreen base
- brakes [0.66,0.3,0.81] outside the wheel outer face (x=0.6)
- suspension [0.7,0.66,0.81] on the shoulder above the arch (the arch interior is hidden by the wheel)
- wheelFocus [0.43,0.3,0.81] wheel centre
- overview [4.7,4.6,8.0] -> [0.1,0.5,0.15], fov 35: whole car fits NDC x in [-0.91,0.78] at aspect 0.45 (width-bound, car is small on screen); elevated so the bonnet is visible.

Proof: proj-side/top/front.png in ~/agent-trash/autofixer-3d/hatchback/ (wireframe + dots). Emulator screenshot not taken.
