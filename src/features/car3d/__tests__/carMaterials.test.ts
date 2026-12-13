import * as THREE from 'three';
import type { Vec3 } from '@/data/bodyTypes';
import { applyCarMaterials, classifyPart, hoodBox } from '../carMaterials';

type Hotspots = Parameters<typeof hoodBox>[0] & { brakes: Vec3 };
const HOTSPOTS: Record<string, Hotspots> = {
  sedan: { brakes: [0.64, 0.3, 0.66], engine: [0, 0.79, 0.85], filters: [-0.4, 0.785, 0.88], battery: [0.4, 0.785, 0.88], wipers: [0, 0.85, 0.58] },
  hatchback: { brakes: [0.66, 0.3, 0.81], engine: [0, 0.76, 0.95], filters: [-0.3, 0.76, 0.95], battery: [0.3, 0.76, 0.95], wipers: [0, 0.86, 0.6] },
  suv: { brakes: [0.64, 0.3, 0.7], engine: [0, 0.83, 0.95], filters: [0.4, 0.83, 0.95], battery: [-0.4, 0.83, 0.95], wipers: [0, 0.86, 0.68] },
};

describe('classifyPart', () => {
  it('treats wheel nodes and their children as wheels, whatever the material is called', () => {
    expect(classifyPart(['mesh', 'wheel-front-left', 'Sketchfab_Scene'], 'colormap')).toBe('wheel');
    expect(classifyPart(['Tyre_03'], 'glass')).toBe('wheel');
  });

  it('finds glass and chrome by material name when a model provides them', () => {
    expect(classifyPart(['body'], 'Window_Glass')).toBe('glass');
    expect(classifyPart(['body'], 'chrome_trim')).toBe('chrome');
  });

  it('falls back to body for the single-atlas Kenney meshes', () => {
    expect(classifyPart(['body', 'Scene'], 'colormap')).toBe('body');
  });
});

describe('hoodBox', () => {
  it.each(Object.keys(HOTSPOTS))('%s: covers the bay parts, excludes the windscreen and wheels', (name) => {
    const h = HOTSPOTS[name];
    const box = hoodBox(h, { min: [-0.75, 0, -1.27], max: [0.75, 1.3, 1.27] });
    const inside = (p: readonly number[]) => p.every((v, i) => v >= box.min[i] && v <= box.max[i]);
    expect(inside(h.engine)).toBe(true);
    expect(inside(h.filters)).toBe(true);
    expect(inside(h.battery)).toBe(true);
    expect(inside([0, h.engine[1], h.wipers[2] - 0.2])).toBe(false);
    expect(inside(h.brakes)).toBe(false);
  });
});

describe('applyCarMaterials', () => {
  function fakeCar() {
    const root = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 2), new THREE.MeshStandardMaterial({ name: 'colormap' }));
    body.name = 'body';
    body.position.set(0, 0.15, -0.03);
    const wheel = new THREE.Group();
    wheel.name = 'wheel-front-left';
    const tyre = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.6, 0.6), new THREE.MeshStandardMaterial({ name: 'colormap' }));
    wheel.add(tyre);
    root.add(body, wheel);
    return { root, body, tyre };
  }

  it('gives the wheel and the body different surfaces and adds one ghost pass for the bonnet', () => {
    const { root, body, tyre } = fakeCar();
    const hood = applyCarMaterials(root, HOTSPOTS.sedan);
    expect(hood).not.toBeNull();
    expect((tyre.material as THREE.MeshStandardMaterial).roughness).toBeGreaterThan((body.material as THREE.MeshStandardMaterial).roughness);
    expect(body.children).toHaveLength(1);
  });

  it('hides the ghost pass once the bonnet is fully open and shows it again when closed', () => {
    const { root, body } = fakeCar();
    const hood = applyCarMaterials(root, HOTSPOTS.sedan);
    const ghost = body.children[0];
    hood?.setOpen(1);
    expect(ghost.visible).toBe(false);
    hood?.setOpen(0.4);
    expect(ghost.visible).toBe(true);
  });
});
