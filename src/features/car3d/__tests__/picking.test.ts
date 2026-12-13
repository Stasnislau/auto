import * as THREE from 'three';
import { pickZone, type ZoneTargets } from '../picking';

const size = { width: 400, height: 800 };

function setup() {
  const camera = new THREE.PerspectiveCamera(35, size.width / size.height, 0.1, 50);
  camera.position.set(0, 0, 5);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const make = (x: number) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial());
    mesh.position.x = x;
    mesh.updateMatrixWorld();
    return mesh;
  };
  const left = make(-0.6);
  const right = make(0.6);
  const targets: ZoneTargets = new Map([[left, 'engine'], [right, 'battery']]);
  return { camera, targets, left, right };
}

describe('pickZone', () => {
  it('returns the zone whose target sits under the tap', () => {
    const { camera, targets } = setup();
    // screen centre is x = 0; the spheres are at world x = -0.6 / +0.6
    const leftPx = pickZone(48, 400, size, camera, targets);
    const rightPx = pickZone(352, 400, size, camera, targets);
    expect(leftPx).toBe('engine');
    expect(rightPx).toBe('battery');
  });

  it('maps screen y upwards: a target above the centre is hit by a tap in the upper half only', () => {
    const { camera, left } = setup();
    left.position.set(0, 1.2, 0);
    left.updateMatrixWorld();
    const targets: ZoneTargets = new Map([[left, 'engine']]);
    expect(pickZone(200, 150, size, camera, targets)).toBe('engine');
    expect(pickZone(200, 650, size, camera, targets)).toBeNull();
  });

  it('returns null on empty space', () => {
    const { camera, targets } = setup();
    expect(pickZone(200, 60, size, camera, targets)).toBeNull();
  });

  it('picks the nearer zone when two overlap along the ray', () => {
    const { camera, left, right } = setup();
    left.position.set(0, 0, 0);
    right.position.set(0, 0, 1.5);
    left.updateMatrixWorld();
    right.updateMatrixWorld();
    const targets: ZoneTargets = new Map([[left, 'engine'], [right, 'battery']]);
    expect(pickZone(200, 400, size, camera, targets)).toBe('battery');
  });

  it('still picks an invisible hit volume and resolves a hit on a child to its tagged ancestor', () => {
    const { camera } = setup();
    const group = new THREE.Group();
    const child = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial());
    child.visible = false;
    group.add(child);
    group.updateMatrixWorld(true);
    expect(pickZone(200, 400, size, camera, new Map([[group, 'wheels']]))).toBe('wheels');
  });

  it('returns null for a zero-sized canvas', () => {
    const { camera, targets } = setup();
    expect(pickZone(10, 10, { width: 0, height: 0 }, camera, targets)).toBeNull();
  });
});
