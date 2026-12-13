import type { Vec3 } from '@/data/bodyTypes';

/** Facing above this counts as seen by the camera; the highlight is fully on by FULL_FACING and fades in between. */
const VISIBLE_FACING = 0.15;
const FULL_FACING = 0.45;

/** Wraps an angle into (-PI, PI]. */
export function wrapAngle(angle: number): number {
  const turn = 2 * Math.PI;
  const wrapped = angle - turn * Math.round(angle / turn);
  return wrapped === -Math.PI ? Math.PI : wrapped;
}

/**
 * How squarely a zone's anchor faces the camera, -1..1: the dot product of its outward direction
 * (anchor minus the car centre, on the ground plane) with the direction to the camera, after the car
 * has turned by `yaw` about the vertical axis. `cameraDir` is the horizontal [x, z] direction from the
 * car to the camera.
 */
export function zoneFacing(anchor: Vec3, centre: Vec3, yaw: number, cameraDir: readonly [number, number]): number {
  const x = anchor[0] - centre[0];
  const z = anchor[2] - centre[2];
  const length = Math.hypot(x, z);
  const camLength = Math.hypot(cameraDir[0], cameraDir[1]);
  if (length === 0 || camLength === 0) return 0;
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const turnedX = x * cos + z * sin;
  const turnedZ = -x * sin + z * cos;
  return (turnedX * cameraDir[0] + turnedZ * cameraDir[1]) / (length * camLength);
}

/** 0 on the hidden side, 1 clearly in view, smooth in between so the highlight fades as the car turns. */
export function highlightAlpha(facing: number): number {
  const t = Math.min(1, Math.max(0, (facing - VISIBLE_FACING) / (FULL_FACING - VISIBLE_FACING)));
  return t * t * (3 - 2 * t);
}
