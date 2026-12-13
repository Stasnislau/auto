import { Suspense, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Asset } from 'expo-asset';
import { useGLTF } from '@react-three/drei/native';
import type { PartState, PartZone } from '@/domain/types';
import { PART_MODELS } from '@/data/partModels';
import type { Vec3 } from '@/data/bodyTypes';
import { stateStyle } from '@/theme/stateStyle';
import { layoutZone, partSize } from './bayLayout';
import { partMaterial } from './partMaterials';

export interface BayPart {
  partKey: string;
  zone: PartZone;
  state: PartState;
}

const SINK = 0.1;                // how far below the hotspot the part sits, so it is under the hood
const GLOW_INTENSITY = 0.45;

interface PartProps {
  part: BayPart;
  position: Vec3;
  size: number;
  selected: boolean;
  targets: Map<THREE.Object3D, PartZone>;
}

function BayPartModel({ part, position, size, selected, targets }: PartProps) {
  const gltf = useGLTF(Asset.fromModule(PART_MODELS[part.partKey]).uri);
  const object = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const materials = useMemo(() => {
    const made: THREE.MeshStandardMaterial[] = [];
    object.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      const material = partMaterial(node.name || node.parent?.name || '');
      node.material = material;
      made.push(material);
    });
    return made;
  }, [object]);

  useEffect(() => {
    targets.set(object, part.zone);
    return () => {
      targets.delete(object);
    };
  }, [object, targets, part.zone]);

  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);

  useEffect(() => {
    materials.forEach((m) => {
      m.emissive.set(selected ? stateStyle[part.state].marker : '#000000');
      m.emissiveIntensity = selected ? GLOW_INTENSITY : 0;
    });
  }, [materials, selected, part.state]);

  return <primitive object={object} position={position} scale={size} />;
}

interface EngineBayPartsProps {
  parts: readonly BayPart[];
  hotspots: Readonly<Partial<Record<PartZone, Vec3>>>;
  selectedZone: PartZone | null;
  targets: Map<THREE.Object3D, PartZone>;
  /** Length of the car model in scene units; parts are sized as real parts against a real car of that length. */
  carLength: number;
}

/** The parts the car has, set under the hood at their zone's hotspot, glowing in their state colour once their zone is selected. */
export function EngineBayParts({ parts, hotspots, selectedZone, targets, carLength }: EngineBayPartsProps) {
  const zones = [...new Set(parts.map((p) => p.zone))];
  return (
    <Suspense fallback={null}>
      {zones.flatMap((zone) => {
        const anchor = hotspots[zone];
        const inZone = parts.filter((p) => p.zone === zone && PART_MODELS[p.partKey] !== undefined && partSize(p.partKey, carLength) > 0);
        if (!anchor) return [];
        const sizes = inZone.map((p) => partSize(p.partKey, carLength));
        const positions = layoutZone([anchor[0], anchor[1] - SINK, anchor[2]], sizes, carLength);
        return inZone.map((part, i) => (
          <BayPartModel key={part.partKey} part={part} position={positions[i]} size={sizes[i]} selected={selectedZone === zone} targets={targets} />
        ));
      })}
    </Suspense>
  );
}
