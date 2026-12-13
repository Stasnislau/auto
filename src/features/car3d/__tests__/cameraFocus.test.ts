import type { BodyTypeSpec } from '@/data/bodyTypes';
import type { PartZone } from '@/domain/types';
import * as THREE from 'three';
import { cameraFocus, cameraPreset, fitOverview, hoodOpenFor, isBayZone, topDownFocus, sideFocus, worldVertices, zoneAnchor } from '../cameraFocus';

describe('cameraFocus', () => {
  it('places the camera on the same side of the car as the target', () => {
    expect(cameraFocus([0.4, 0.8, 0.9]).position[0]).toBeGreaterThan(0.4);
    expect(cameraFocus([-0.4, 0.8, 0.9]).position[0]).toBeLessThan(-0.4);
  });

  it('looks at the target from in front of and above it', () => {
    const preset = cameraFocus([0, 0.8, 1]);
    expect(preset.target).toEqual([0, 0.8, 1]);
    expect(preset.position[2]).toBeGreaterThan(1);
    expect(preset.position[1]).toBeGreaterThan(0.8);
  });
});

describe('cameraPreset', () => {
  const spec: BodyTypeSpec = {
    model: 0,
    wheelNodes: ['wheel-front-left', 'wheel-front-right', 'wheel-back-left', 'wheel-back-right'],
    hotspots: {
      brakes: [0.6, 0.3, 0.7], suspension: [0.6, 0.7, 0.7], engine: [0, 0.8, 0.9],
      filters: [0.4, 0.8, 0.9], battery: [-0.4, 0.8, 0.9], wipers: [0, 0.9, 0.5],
    },
    wheelFocus: [0.45, 0.3, 0.7],
    overview: { position: [3, 2, 3], target: [0, 0.5, 0], fov: 35 },
  };

  it('is the overview when no zone is selected', () => {
    expect(cameraPreset(spec, null, spec.overview)).toBe(spec.overview);
  });

  it('focuses a hood zone on its hotspot and wheels on the wheel focus point', () => {
    expect(cameraPreset(spec, 'battery', spec.overview).target).toEqual(spec.hotspots.battery);
    expect(cameraPreset(spec, 'wheels', spec.overview).target).toEqual(spec.wheelFocus);
    expect(zoneAnchor(spec, 'wheels')).toEqual(spec.wheelFocus);
  });
});

describe('sideFocus', () => {
  it('looks at the anchor from its own outward side at the same height, not from the front', () => {
    const right = sideFocus([0.43, 0.3, 0.81]);
    const left = sideFocus([-0.43, 0.3, 0.81]);
    expect(right.target).toEqual([0.43, 0.3, 0.81]);
    expect(right.position[0]).toBeGreaterThan(0.43);
    expect(left.position[0]).toBeLessThan(-0.43);
    expect(right.position[2]).toBe(0.81);
    expect(Math.abs(right.position[1] - 0.3)).toBeLessThan(0.3);
  });
});

describe('bay zones', () => {
  it('open the hood for engine, filters, battery and wipers only', () => {
    expect(['engine', 'filters', 'battery', 'wipers'].map((z) => hoodOpenFor(z as PartZone))).toEqual([1, 1, 1, 1]);
    expect(['wheels', 'brakes', 'suspension'].map((z) => hoodOpenFor(z as PartZone))).toEqual([0, 0, 0]);
    expect(hoodOpenFor(null)).toBe(0);
    expect(isBayZone('battery')).toBe(true);
  });

  it('look down at the target, from above and slightly in front, never sideways', () => {
    const target = [0.3, 0.76, 0.95] as const;
    const preset = topDownFocus(target);
    expect(preset.target).toEqual(target);
    expect(preset.position[0]).toBe(target[0]);
    expect(preset.position[2]).toBeGreaterThan(target[2]);
    const dy = preset.position[1] - target[1];
    const dz = preset.position[2] - target[2];
    expect(dy).toBeGreaterThan(dz * 2);
  });

  it('are used by cameraPreset for bay zones while wheels keep the side focus', () => {
    const spec: BodyTypeSpec = {
      model: 0,
      wheelNodes: ['wheel-front-left', 'wheel-front-right', 'wheel-back-left', 'wheel-back-right'],
      hotspots: {
        brakes: [0.6, 0.3, 0.7], suspension: [0.6, 0.7, 0.7], engine: [0, 0.8, 0.9],
        filters: [0.4, 0.8, 0.9], battery: [-0.4, 0.8, 0.9], wipers: [0, 0.9, 0.5],
      },
      wheelFocus: [0.45, 0.3, 0.7],
      overview: { position: [3, 2, 3], target: [0, 0.5, 0], fov: 35 },
    };
    expect(cameraPreset(spec, 'battery', spec.overview)).toEqual(topDownFocus(spec.hotspots.battery));
    expect(cameraPreset(spec, 'wheels', spec.overview)).toEqual(sideFocus(spec.wheelFocus));
    expect(cameraPreset(spec, 'brakes', spec.overview)).toEqual(sideFocus(spec.hotspots.brakes));
  });
});

describe('fitOverview', () => {
  const box = new THREE.Box3(new THREE.Vector3(-0.7, 0, -1.4), new THREE.Vector3(0.7, 1.2, 1.4));
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(
    (i) => new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z),
  );
  const hint = { position: [3, 2, 3.4], target: [0, 0.5, 0.2], fov: 35 } as const;

  function ndcRange(points: THREE.Vector3[], preset: ReturnType<typeof fitOverview>, aspect: number) {
    const camera = new THREE.PerspectiveCamera(preset.fov, aspect, 0.01, 100);
    camera.position.set(...preset.position);
    camera.lookAt(...preset.target);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    const projected = points.map((p) => p.clone().project(camera));
    const xs = projected.map((p) => p.x);
    const ys = projected.map((p) => p.y);
    return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
  }
  const halfExtent = (r: ReturnType<typeof ndcRange>) => Math.max(r.maxX - r.minX, r.maxY - r.minY) / 2;

  it('fills the requested share of the canvas at a portrait aspect', () => {
    const range = ndcRange(corners, fitOverview(corners, hint, 0.6, 0.85), 0.6);
    expect(halfExtent(range)).toBeCloseTo(0.85, 1);
  });

  it('centres a lopsided silhouette instead of leaving it against one edge', () => {
    const lopsided = [...corners, new THREE.Vector3(0.7, 0.6, 5)];
    const range = ndcRange(lopsided, fitOverview(lopsided, hint, 1, 0.85), 1);
    expect(Math.abs(range.minX + range.maxX)).toBeLessThan(0.05);
    expect(Math.abs(range.minY + range.maxY)).toBeLessThan(0.05);
    expect(halfExtent(range)).toBeCloseTo(0.85, 1);
  });

  it('lets a tall silhouette set the distance on a wide canvas', () => {
    const tall = [new THREE.Vector3(-0.2, 0, 0), new THREE.Vector3(0.2, 3, 0)];
    const range = ndcRange(tall, fitOverview(tall, { position: [0, 0, 5], target: [0, 1.5, 0], fov: 35 }, 2, 0.85), 2);
    expect(halfExtent(range)).toBeCloseTo(0.85, 1);
    expect(range.maxY - range.minY).toBeGreaterThan(range.maxX - range.minX);
  });

  it('keeps the car inside the canvas at any aspect, backing off more for a narrower canvas', () => {
    const narrow = fitOverview(corners, hint, 0.4, 0.85);
    const wide = fitOverview(corners, hint, 1.5, 0.85);
    const dist = (p: typeof narrow) => new THREE.Vector3(...p.position).distanceTo(new THREE.Vector3(...p.target));
    expect(dist(narrow)).toBeGreaterThan(dist(wide));
    expect(halfExtent(ndcRange(corners, narrow, 0.4))).toBeLessThan(0.9);
  });

  it('views the box from the hinted side', () => {
    const preset = fitOverview(corners, hint, 0.6, 0.85);
    expect(Math.sign(preset.position[0] - preset.target[0])).toBe(1);
    expect(preset.position[2]).toBeGreaterThan(preset.target[2]);
  });
});

describe('worldVertices', () => {
  it('returns mesh vertices in world space, through parent transforms', () => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2));
    const parent = new THREE.Group();
    parent.position.set(10, 0, 0);
    parent.scale.setScalar(2);
    parent.add(mesh);
    const xs = worldVertices(parent).map((p) => p.x);
    expect(Math.min(...xs)).toBeCloseTo(8);
    expect(Math.max(...xs)).toBeCloseTo(12);
  });
});
