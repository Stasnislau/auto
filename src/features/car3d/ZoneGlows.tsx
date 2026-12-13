import { useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber/native';
import type { PartState, PartZone } from '@/domain/types';
import type { BodyTypeSpec } from '@/data/bodyTypes';
import { stateGlow } from '@/theme/stateStyle';
import { zoneAnchor } from './cameraFocus';
import { highlightAlpha, zoneFacing } from './visibility';
import type { OrbitState } from './CarScene';

const GLOW_ZONES: readonly PartZone[] = ['wheels', 'brakes', 'suspension', 'engine', 'filters', 'battery', 'wipers'];
const DISC_RADIUS = 0.1;
const RING_INNER = 0.1;
const RING_OUTER = 0.125;
const DISC_OPACITY = 0.3;

interface GlowProps {
  position: THREE.Vector3Tuple;
  color: string;
  anchor: THREE.Vector3Tuple;
  centre: THREE.Vector3Tuple;
  cameraDir: readonly [number, number];
  orbit: RefObject<OrbitState>;
}

function Glow({ position, color, anchor, centre, cameraDir, orbit }: GlowProps) {
  const group = useRef<THREE.Group>(null);
  const disc = useRef<THREE.MeshBasicMaterial>(null);
  const ring = useRef<THREE.MeshBasicMaterial>(null);
  const parentQuat = useRef(new THREE.Quaternion()).current;

  useFrame(({ camera }) => {
    const alpha = highlightAlpha(zoneFacing(anchor, centre, orbit.current.yaw, cameraDir));
    if (disc.current) disc.current.opacity = alpha * DISC_OPACITY;
    if (ring.current) ring.current.opacity = alpha * 0.9;
    if (group.current) {
      group.current.visible = alpha > 0;
      // face the camera whatever the car's own turn: cancel the parent's rotation
      group.current.parent?.getWorldQuaternion(parentQuat);
      group.current.quaternion.copy(parentQuat.invert()).multiply(camera.quaternion);
    }
  });

  return (
    <group ref={group} position={position} renderOrder={5}>
      <mesh>
        <circleGeometry args={[DISC_RADIUS, 24]} />
        <meshBasicMaterial ref={disc} color={color} transparent opacity={0} depthTest={false} />
      </mesh>
      <mesh>
        <ringGeometry args={[RING_INNER, RING_OUTER, 24]} />
        <meshBasicMaterial ref={ring} color={color} transparent opacity={0} depthTest={false} />
      </mesh>
    </group>
  );
}

interface ZoneGlowsProps {
  spec: BodyTypeSpec;
  zones: Partial<Record<PartZone, PartState>>;
  orbit: RefObject<OrbitState>;
}

/** A soft coloured disc and ring at each zone's anchor, in the part's state colour, fading in only while the zone faces the camera. */
export function ZoneGlows({ spec, zones, orbit }: ZoneGlowsProps) {
  const dx = spec.overview.position[0] - spec.overview.target[0];
  const dz = spec.overview.position[2] - spec.overview.target[2];
  const cameraDir: readonly [number, number] = [dx, dz];
  return (
    <>
      {GLOW_ZONES.map((zone) => {
        const state = zones[zone];
        if (!state) return null;
        const anchor = zoneAnchor(spec, zone);
        return (
          <Glow
            key={zone}
            position={[...anchor]}
            color={stateGlow[state]}
            anchor={[...anchor]}
            centre={[0, 0, 0]}
            cameraDir={cameraDir}
            orbit={orbit}
          />
        );
      })}
    </>
  );
}
