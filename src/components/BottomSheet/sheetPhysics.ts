import { sheetTuning } from '@/theme/motion';

/** Dragging above the open position is damped; below it follows the finger 1:1. */
export function rubberBand(y: number): number {
  'worklet';
  return y < 0 ? y * sheetTuning.rubberBand : y;
}

/** true = dismiss, false = snap back. H = sheet height in px, velocityY in px/s (down is positive). */
export function decideRelease(translateY: number, velocityY: number, H: number): boolean {
  'worklet';
  if (velocityY < sheetTuning.upwardFlickCancel) return false;
  const projected = translateY + velocityY * sheetTuning.projectionSeconds;
  return (
    translateY > H * sheetTuning.dismissDistance ||
    velocityY > sheetTuning.dismissVelocity ||
    projected > H * sheetTuning.projectedDismiss
  );
}

export type SheetEdge = 'bottom' | 'left' | 'right';

/** left and right are side drawers: they slide along x and fill the full height. */
export function isSideEdge(edge: SheetEdge): boolean {
  return edge !== 'bottom';
}

/** Finger travel or velocity along the closing direction of the edge: positive = towards closed (down for bottom, left for left, right for right). */
export function alongClose(edge: SheetEdge, x: number, y: number): number {
  'worklet';
  if (edge === 'left') return -x;
  return edge === 'right' ? x : y;
}

/** Screen-space transform offset for a closing-axis travel: bottom moves down (+y), left moves left (-x), right moves right (+x). */
export function edgeOffset(edge: SheetEdge, travel: number): { x: number; y: number } {
  'worklet';
  if (edge === 'left') return { x: -travel, y: 0 };
  return edge === 'right' ? { x: travel, y: 0 } : { x: 0, y: travel };
}
