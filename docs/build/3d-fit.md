# 3D fit, bay parts, highlights (builder A)
- fitOverview now fits real mesh vertices (worldVertices) and re-centres on the silhouette; before: car 62% of canvas width, after about 85% (3d-fit-*.png). ?body works, but reopening the SAME route in Expo Go is a no-op: detour via another route first (shot.sh does).
- CarView3D uses the shared Loader; stateStyle gained sceneMarker (grey for ok/new) and stateGlow (green/yellow/red/dark red from theme tokens).
- Camera: bay zones top-down + hoodOpenFor; other zones sideFocus (straight on from outside). EngineBayParts (real sizes via bayLayout, materials by sub-mesh via partMaterials, emissive tint when selected). ZoneGlows + visibility.ts: ring/disc fades by facing; yaw wraps on settle, settle only when a zone is selected.
- Button "Szczegoly czesci" (CarView3D onOpenDetails, wired in InspectScreen).
- Mutations: fit backoff/recentre/height, pickZone y/nearest/parent, layout gap, hood zones all red; two survivors (height-only fit, y axis) got tests and are now red.
- Not done: pitch from vertical drag; orbit around the selected part as target; emissive tint for visible non-selected bay parts (discs only); wheel screenshot after the distance bump.
