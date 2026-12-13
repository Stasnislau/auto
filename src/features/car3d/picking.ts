import * as THREE from 'three';
import type { PartZone } from '@/domain/types';

export type ZoneTargets = ReadonlyMap<THREE.Object3D, PartZone>;

/** The zone under a screen point (pixels, relative to the canvas), nearest hit first; null on a miss. */
export function pickZone(
  x: number,
  y: number,
  size: { width: number; height: number },
  camera: THREE.Camera,
  targets: ZoneTargets,
): PartZone | null {
  if (size.width === 0 || size.height === 0) return null;
  const ndc = new THREE.Vector2((x / size.width) * 2 - 1, -(y / size.height) * 2 + 1);
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects([...targets.keys()], true);
  for (const hit of hits) {
    for (let node: THREE.Object3D | null = hit.object; node; node = node.parent) {
      const zone = targets.get(node);
      if (zone) return zone;
    }
  }
  return null;
}
