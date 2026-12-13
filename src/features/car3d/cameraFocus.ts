import * as THREE from 'three';
import type { PartZone } from '@/domain/types';
import type { BodyTypeSpec, CameraPreset, Vec3 } from '@/data/bodyTypes';

/** Where the camera sits to look at `target` from the car's front, on the side the target is on. */
export function cameraFocus(target: Vec3): CameraPreset {
  const side = target[0] < 0 ? -1 : 1;
  return {
    position: [target[0] + 1.3 * side, target[1] + 0.9, target[2] + 1.5],
    target,
    fov: 35,
  };
}

/** The point on the car a zone's marker sits at (raw model space). */
export function zoneAnchor(spec: BodyTypeSpec, zone: PartZone): Vec3 {
  return zone === 'wheels' ? spec.wheelFocus : spec.hotspots[zone];
}

/** Face a side-mounted part straight on: from its outward (lateral) side, at its own height, centred on it. */
export function sideFocus(anchor: Vec3): CameraPreset {
  const side = anchor[0] < 0 ? -1 : 1;
  return { position: [anchor[0] + 1.9 * side, anchor[1] + 0.1, anchor[2]], target: anchor, fov: 35 };
}

const BAY_ZONES: readonly PartZone[] = ['engine', 'filters', 'battery', 'wipers'];

/** Zones whose parts sit under the hood: they get a top-down view with the hood open. */
export function isBayZone(zone: PartZone | null): boolean {
  return zone !== null && BAY_ZONES.includes(zone);
}

/** 0 = hood closed, 1 = hood open: open exactly while a bay zone is selected. */
export function hoodOpenFor(zone: PartZone | null): 0 | 1 {
  return isBayZone(zone) ? 1 : 0;
}

/** Looking down at `target` from above and a little in front of it. */
export function topDownFocus(target: Vec3): CameraPreset {
  return { position: [target[0], target[1] + 2.1, target[2] + 0.6], target, fov: 35 };
}

/** The overview preset (already fitted to the model and canvas) when nothing is selected; top-down for bay zones, straight-on from the outside otherwise. */
export function cameraPreset(spec: BodyTypeSpec, selectedZone: PartZone | null, overview: CameraPreset): CameraPreset {
  if (!selectedZone) return overview;
  const anchor = zoneAnchor(spec, selectedZone);
  return isBayZone(selectedZone) ? topDownFocus(anchor) : sideFocus(anchor);
}

const FIT_ITERATIONS = 8;

/** Every vertex of the object's meshes in world space; the silhouette the overview is fitted to. */
export function worldVertices(object: THREE.Object3D): THREE.Vector3[] {
  object.updateWorldMatrix(true, true);
  const points: THREE.Vector3[] = [];
  object.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const position = node.geometry.getAttribute('position');
    for (let i = 0; i < position.count; i++) {
      points.push(new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(node.matrixWorld));
    }
  });
  return points;
}

/**
 * Overview camera for a model measured at load: looks from the direction of `hint` (the body type's
 * overview preset, direction and fov only), re-centres on the points' projected silhouette and backs off
 * until its widest half-extent fills `fill` of the canvas width/height at the canvas's real aspect ratio.
 */
export function fitOverview(points: readonly THREE.Vector3[], hint: CameraPreset, aspect: number, fill: number): CameraPreset {
  const box = new THREE.Box3().setFromPoints([...points]);
  const center = box.getCenter(new THREE.Vector3());
  const direction = new THREE.Vector3(...hint.position).sub(new THREE.Vector3(...hint.target)).normalize();
  const camera = new THREE.PerspectiveCamera(hint.fov, aspect, 0.01, 100);
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(hint.fov) / 2);
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  let distance = box.getSize(new THREE.Vector3()).length();
  for (let i = 0; i < FIT_ITERATIONS; i++) {
    camera.position.copy(center).addScaledVector(direction, distance);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const point of points) {
      const p = point.clone().project(camera);
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
    const halfHeight = tanHalfFov * distance;
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    center.addScaledVector(right, ((minX + maxX) / 2) * halfHeight * aspect).addScaledVector(up, ((minY + maxY) / 2) * halfHeight);
    distance *= Math.max(maxX - minX, maxY - minY) / 2 / fill;
  }
  const position = center.clone().addScaledVector(direction, distance);
  return { position: [position.x, position.y, position.z], target: [center.x, center.y, center.z], fov: hint.fov };
}
