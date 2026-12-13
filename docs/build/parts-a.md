# parts-a (builder)
Project: engineer/projects/autofixer-parts-a (model.py = 6 parts at X offsets, export_parts.py = split + coarse tessellate + Z-up->Y-up + longest side 1.0).
Rebuild: `eng build autofixer-parts-a --allow-interference` (overlaps of sub-parts are intentional), then `.venv/bin/python projects/autofixer-parts-a/export_parts.py 4 0.9`.
eng's own model.glb is too dense (spring 400k tris), so export_parts.py tessellates with tol=4mm, angle 0.9 rad itself. No materials in GLB; meshes named by sub-part.
Previews: ~/agent-trash/autofixer-parts/*.png (eng viewer, grey, no colours).
