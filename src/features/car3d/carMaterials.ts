import * as THREE from 'three';
import type { Vec3 } from '@/data/bodyTypes';

export type CarLookName = 'realistic' | 'ghost' | 'clay';

export type PartClass = 'body' | 'wheel' | 'glass' | 'chrome';

interface MaterialParams { metalness: number; roughness: number }

const PARAMS: Record<PartClass, MaterialParams> = {
  body: { metalness: 0.6, roughness: 0.35 },
  wheel: { metalness: 0, roughness: 0.9 },
  glass: { metalness: 0, roughness: 0.08 },
  chrome: { metalness: 1, roughness: 0.15 },
};

const CLAY = { color: '#a4a5ab', metalness: 0, roughness: 0.9 };
const GHOST_SHELL = { color: '#9fb0c2', opacity: 0.18 };
const GHOST_EDGE = { color: '#1d2733', opacity: 0.7, thresholdAngle: 30 };

const GLASS_NAME = /glass|window|windshield|windscreen/i;
const CHROME_NAME = /chrome|bumper|trim|mirror/i;
const WHEEL_NAME = /wheel|tyre|tire|rim/i;

/**
 * Picks a material class from names only, so another GLB can drop in.
 * `nodeNames` is the mesh name followed by its ancestors' names (the wheel mesh may sit under a wheel group).
 */
export function classifyPart(nodeNames: readonly string[], materialName: string): PartClass {
  if (nodeNames.some((name) => WHEEL_NAME.test(name))) return 'wheel';
  if (GLASS_NAME.test(materialName) || nodeNames.some((name) => GLASS_NAME.test(name))) return 'glass';
  if (CHROME_NAME.test(materialName) || nodeNames.some((name) => CHROME_NAME.test(name))) return 'chrome';
  return 'body';
}

function ancestry(node: THREE.Object3D): string[] {
  const names: string[] = [];
  for (let current: THREE.Object3D | null = node; current; current = current.parent) names.push(current.name);
  return names;
}

export interface Box { min: Vec3; max: Vec3 }

const HOOD_PAD_X = 0.12;
const HOOD_PAD_Y = 0.14;

/**
 * The bonnet region in car space: from the windscreen base (wipers) to the car's front, across the bay parts
 * (engine, filters, battery) plus a margin, from just under the bay parts up through the roofline.
 */
export function hoodBox(hotspots: { engine: Vec3; filters: Vec3; battery: Vec3; wipers: Vec3 }, bounds: Box): Box {
  const bay = [hotspots.engine, hotspots.filters, hotspots.battery];
  const xs = bay.map((p) => p[0]);
  const ys = bay.map((p) => p[1]);
  return {
    min: [Math.min(...xs) - HOOD_PAD_X, Math.min(...ys) - HOOD_PAD_Y, hotspots.wipers[2]],
    max: [Math.max(...xs) + HOOD_PAD_X, bounds.max[1], bounds.max[2]],
  };
}

export interface HoodControl {
  /** 0 = bonnet ghosted so the bay shows through, 1 = bonnet fully hidden */
  setOpen: (open: number) => void;
}

const GHOST_ALPHA = 0.25;
const EDGE_ALPHA = 0.6;
const EDGE_WIDTH = 0.03;

const VARYING = 'varying vec3 vHoodPos;\nuniform vec3 uHoodMin;\nuniform vec3 uHoodMax;\nuniform float uHoodOpen;\n';
const IN_HOOD = 'bool inHood = all(greaterThanEqual(vHoodPos, uHoodMin)) && all(lessThanEqual(vHoodPos, uHoodMax));\n';

function patchHood(material: THREE.MeshStandardMaterial, mode: 'solid' | 'ghost', uniforms: HoodUniforms) {
  material.customProgramCacheKey = () => `car-hood-${mode}`;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vHoodPos;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHoodPos = position;');
    const gate = mode === 'solid' ? 'if (inHood) discard;' : 'if (!inHood) discard;';
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${VARYING}void main() {`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${IN_HOOD}${gate}`);
    if (mode === 'ghost') {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `float edgeDist = min(min(vHoodPos.x - uHoodMin.x, uHoodMax.x - vHoodPos.x), min(vHoodPos.z - uHoodMin.z, uHoodMax.z - vHoodPos.z));
        float edge = 1.0 - smoothstep(0.0, ${EDGE_WIDTH.toFixed(3)}, edgeDist);
        diffuseColor.a = mix(${GHOST_ALPHA.toFixed(2)}, ${EDGE_ALPHA.toFixed(2)}, edge) * (1.0 - uHoodOpen);
        #include <opaque_fragment>`,
      );
    }
  };
}

interface HoodUniforms {
  uHoodMin: { value: THREE.Vector3 };
  uHoodMax: { value: THREE.Vector3 };
  uHoodOpen: { value: number };
}

/** x-ray look: translucent desaturated shell with crisp outline edges; wheels and parts stay solid */
function shellAsXray(mesh: THREE.Mesh, material: THREE.MeshStandardMaterial) {
  material.map = null;
  material.color.set(GHOST_SHELL.color);
  material.metalness = 0;
  material.roughness = 0.8;
  material.transparent = true;
  material.opacity = GHOST_SHELL.opacity;
  material.depthWrite = false;
  mesh.renderOrder = 1;
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry, GHOST_EDGE.thresholdAngle),
    new THREE.LineBasicMaterial({ color: GHOST_EDGE.color, transparent: true, opacity: GHOST_EDGE.opacity, depthWrite: false }),
  );
  edges.renderOrder = 2;
  mesh.add(edges);
}

/**
 * Sets metalness/roughness per part class, keeping the colormap, and splits the bonnet region off the body
 * into a translucent second pass. Returns the control for the bonnet, or null if the model has no body mesh.
 */
export function applyCarMaterials(car: THREE.Object3D, hotspots: Parameters<typeof hoodBox>[0], look: CarLookName = 'realistic'): HoodControl | null {
  let hood: HoodControl | null = null;
  const bounds = new THREE.Box3().setFromObject(car);
  const box = hoodBox(hotspots, { min: [bounds.min.x, bounds.min.y, bounds.min.z], max: [bounds.max.x, bounds.max.y, bounds.max.z] });
  const meshes: THREE.Mesh[] = [];
  car.traverse((node) => {
    if (node instanceof THREE.Mesh) meshes.push(node);
  });
  for (const mesh of meshes) {
    const material = mesh.material;
    if (!(material instanceof THREE.MeshStandardMaterial)) continue;
    const kind = classifyPart(ancestry(mesh), material.name);
    Object.assign(material, PARAMS[kind]);
    if (look === 'clay') {
      material.map = null;
      material.color.set(CLAY.color);
      material.metalness = CLAY.metalness;
      material.roughness = CLAY.roughness;
    }
    if (kind !== 'body' || hood) continue;
    if (look === 'ghost') {
      shellAsXray(mesh, material);
      hood = { setOpen: () => undefined };
      continue;
    }

    // the box is in car space; geometry positions are in the mesh's local space (translation only in these models)
    mesh.updateWorldMatrix(true, false);
    const toLocal = mesh.matrixWorld.clone().invert();
    const uniforms: HoodUniforms = {
      uHoodMin: { value: new THREE.Vector3(...box.min).applyMatrix4(toLocal) },
      uHoodMax: { value: new THREE.Vector3(...box.max).applyMatrix4(toLocal) },
      uHoodOpen: { value: 0 },
    };
    const ghostMaterial = material.clone();
    const ghost = new THREE.Mesh(mesh.geometry, ghostMaterial);
    ghostMaterial.transparent = true;
    ghostMaterial.depthWrite = false;
    ghost.renderOrder = 1;
    patchHood(material, 'solid', uniforms);
    patchHood(ghostMaterial, 'ghost', uniforms);
    mesh.add(ghost);
    hood = {
      setOpen: (open) => {
        uniforms.uHoodOpen.value = open;
        ghost.visible = open < 0.99;
      },
    };
  }
  return hood;
}
