import type { BodyType, PartZone } from '../../domain/types';

export type Vec3 = readonly [number, number, number];
export interface CameraPreset { position: Vec3; target: Vec3; fov: number }
export interface BodyTypeSpec {
  model: number;
  wheelNodes: readonly ['wheel-front-left', 'wheel-front-right', 'wheel-back-left', 'wheel-back-right'];
  hotspots: Record<Exclude<PartZone, 'wheels'>, Vec3>;
  wheelFocus: Vec3;
  overview: CameraPreset;
}

export const WHEEL_NODES: BodyTypeSpec['wheelNodes'] = ['wheel-front-left', 'wheel-front-right', 'wheel-back-left', 'wheel-back-right'];

