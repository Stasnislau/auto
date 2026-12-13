import * as THREE from 'three';

interface MaterialSpec {
  color: string;
  metalness: number;
  roughness: number;
  opacity?: number;
}

const PLASTIC: MaterialSpec = { color: '#26272C', metalness: 0.05, roughness: 0.7 };
const METAL: MaterialSpec = { color: '#9096A0', metalness: 0.8, roughness: 0.4 };
const RUBBER: MaterialSpec = { color: '#18181A', metalness: 0, roughness: 0.9 };

/** What each sub-mesh of the engineer-built part models is made of, by the mesh name the model gives it. */
const BY_NAME: Readonly<Record<string, MaterialSpec>> = {
  metal: METAL,
  metal_b: { ...METAL, color: '#7B8089', roughness: 0.5 },
  metal_top: { ...METAL, color: '#B5B9C0', roughness: 0.3 },
  rubber: RUBBER,
  rubber_2: RUBBER,
  case: PLASTIC,
  lid: PLASTIC,
  handle: PLASTIC,
  frame: PLASTIC,
  terminal_pos: { color: '#B3261E', metalness: 0.5, roughness: 0.5 },
  terminal_neg: { color: '#0E0E10', metalness: 0.5, roughness: 0.5 },
  paper: { color: '#E2D8BE', metalness: 0, roughness: 0.95 },
  ceramic: { color: '#EDEAE2', metalness: 0, roughness: 0.35 },
  accent: { color: '#D9731F', metalness: 0.1, roughness: 0.5 },
  plastic: { color: '#E8E4D8', metalness: 0, roughness: 0.3, opacity: 0.6 },
  label: { color: '#F2F2F4', metalness: 0, roughness: 0.8 },
  friction: { color: '#3A3A3E', metalness: 0, roughness: 0.95 },
};

/** A fresh material for the mesh called `name`; unknown names get the black plastic. */
export function partMaterial(name: string): THREE.MeshStandardMaterial {
  const spec = BY_NAME[name] ?? PLASTIC;
  return new THREE.MeshStandardMaterial({
    color: spec.color,
    metalness: spec.metalness,
    roughness: spec.roughness,
    opacity: spec.opacity ?? 1,
    transparent: spec.opacity !== undefined,
  });
}
