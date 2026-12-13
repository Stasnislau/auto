// motion.ts builds an Easing curve at import time; the native reanimated runtime is not available under jest.
jest.mock('react-native-reanimated', () => ({ Easing: { bezier: () => () => 0 } }));

import { sheetTuning } from '@/theme/motion';
import { alongClose, decideRelease, edgeOffset, rubberBand } from '../sheetPhysics';

const H = 500;

describe('decideRelease', () => {
  it('dismisses a slow drag released past the distance line (catches: distance rule dropped)', () => {
    expect(decideRelease(H * sheetTuning.dismissDistance + 1, 0, H)).toBe(true);
  });

  it('snaps back a short slow drag (catches: always-dismiss)', () => {
    expect(decideRelease(H * 0.1, 50, H)).toBe(false);
  });

  it('dismisses a fast downward flick from a tiny distance (catches: velocity rule dropped)', () => {
    expect(decideRelease(5, sheetTuning.dismissVelocity + 1, H)).toBe(true);
  });

  it('dismisses when the projected end point passes half the sheet, below both other thresholds (catches: projection dropped)', () => {
    const translateY = H * 0.2;
    const velocity = (H * sheetTuning.projectedDismiss - translateY) / sheetTuning.projectionSeconds + 1;
    expect(translateY).toBeLessThan(H * sheetTuning.dismissDistance);
    expect(velocity).toBeLessThan(sheetTuning.dismissVelocity);
    expect(decideRelease(translateY, velocity, H)).toBe(true);
  });

  it('snaps back on an upward flick even when dragged far down (catches: upward-cancel dropped)', () => {
    expect(decideRelease(H * 0.9, sheetTuning.upwardFlickCancel - 1, H)).toBe(false);
  });

  it('a gentle upward drift past the line still dismisses by distance (catches: upward-cancel applied to any negative velocity)', () => {
    expect(decideRelease(H * 0.9, -50, H)).toBe(true);
  });

  it('scales the distance line with sheet height (catches: absolute pixel threshold)', () => {
    const drag = 200;
    expect(decideRelease(drag, 0, 400)).toBe(true);
    expect(decideRelease(drag, 0, 1000)).toBe(false);
  });
});

describe('rubberBand', () => {
  it('passes downward drag through 1:1 (catches: damping applied below the top)', () => {
    expect(rubberBand(120)).toBe(120);
    expect(rubberBand(0)).toBe(0);
  });

  it('damps upward drag but keeps its direction (catches: sign flip or no damping)', () => {
    const y = rubberBand(-200);
    expect(y).toBeLessThan(0);
    expect(Math.abs(y)).toBeLessThan(200);
  });
});

describe('left edge', () => {
  const W = 300;

  it('a leftward drag past 30% of the width dismisses (catches: left drag read with the wrong sign)', () => {
    const travel = alongClose('left', -(W * sheetTuning.dismissDistance + 1), 0);
    expect(decideRelease(travel, 0, W)).toBe(true);
  });

  it('a rightward drag never counts as closing travel (catches: sign not mirrored)', () => {
    const travel = alongClose('left', 200, 0);
    expect(travel).toBeLessThan(0);
    expect(decideRelease(travel, 0, W)).toBe(false);
  });

  it('a fast leftward flick dismisses from a tiny distance (catches: velocity sign not mirrored)', () => {
    const velocity = alongClose('left', -(sheetTuning.dismissVelocity + 1), 0);
    expect(decideRelease(alongClose('left', -5, 0), velocity, W)).toBe(true);
  });

  it('a rightward flick cancels even when dragged far left (catches: cancel rule not mirrored)', () => {
    const velocity = alongClose('left', -sheetTuning.upwardFlickCancel + 1, 0);
    expect(decideRelease(alongClose('left', -W * 0.9, 0), velocity, W)).toBe(false);
  });

  it('ignores the vertical axis for the left edge and the horizontal axis for the bottom edge (catches: wrong axis read)', () => {
    expect(alongClose('left', 0, 400)).toBeCloseTo(0);
    expect(alongClose('bottom', 400, 0)).toBe(0);
    expect(alongClose('bottom', 0, 40)).toBe(40);
  });
});

describe('edgeOffset', () => {
  it('moves the closed drawer off the left edge and the sheet off the bottom (catches: swapped axes or sign)', () => {
    expect(edgeOffset('left', 120)).toEqual({ x: -120, y: 0 });
    expect(edgeOffset('bottom', 120)).toEqual({ x: 0, y: 120 });
  });
});
