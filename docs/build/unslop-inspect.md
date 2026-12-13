# unslop inspect
- Before: ~/agent-trash/unslop/inspect-2.png (hint state), inspect-5.png (selected state). Footer under the 3D frame was ~22 dp with the hint and ~57 dp with the selected row, so the frame resized on every selection.
- Change: footer is a fixed space[16] box, content centred (InspectScreen.tsx). "Szczegóły części" sits space[4] from the frame bottom (CarView3D.tsx).
