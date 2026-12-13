import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber/native';
import { useGLTF } from '@react-three/drei/native';
import { Asset } from 'expo-asset';
import { BODY_TYPES } from '@/data/bodyTypes';
import type { BodyType, PartState, PartZone } from '@/domain/types';
import { stateStyle } from '@/theme/stateStyle';
import { applyCarMaterials, type CarLookName } from './carMaterials';
import { CarLook, ContactShadow } from './CarLook';
import { cameraPreset, fitOverview, worldVertices, zoneAnchor } from './cameraFocus';
import { pickZone, type ZoneTargets } from './picking';
import { EngineBayParts, type BayPart } from './EngineBayParts';
import { ZoneGlows } from './ZoneGlows';
import { wrapAngle } from './visibility';

export interface OrbitState {
  yaw: number;
  /** true after a selection change: the car turns back to face the camera until the user drags again */
  settle: boolean;
}

export type PickFn = (x: number, y: number) => PartZone | null;

export interface CarSceneProps {
  bodyType: BodyType;
  zones: Partial<Record<PartZone, PartState>>;
  selectedZone: PartZone | null;
  orbit: RefObject<OrbitState>;
  pickRef: RefObject<PickFn | null>;
  onReady: () => void;
  /** 0..1 target for the bonnet cover (animated); default: open while a front-bay part is selected */
  hoodOpen?: number;
  bayParts?: readonly BayPart[];
  /** visual style; same scene, camera and bonnet logic in all of them */
  look?: CarLookName;
}

const MARKER_ZONES: readonly Exclude<PartZone, 'wheels'>[] = ['brakes', 'suspension', 'engine', 'filters', 'battery', 'wipers'];
const GLOW_STATES: readonly PartState[] = ['dueSoon', 'replace', 'urgent'];
const MARKER_RADIUS = 0.045;
const HIT_RADIUS = 0.12;
const DAMP_LAMBDA = 6;
const HOOD_LAMBDA = 7;
const SHADOW_SPREAD = 1.5;
const FRONT_BAY_ZONES: readonly PartZone[] = ['engine', 'filters', 'battery'];
const SNAP_LAMBDA = 1000;
const OVERVIEW_FILL = 0.85;

function cloneCar(source: THREE.Object3D): THREE.Object3D {
  const clone = source.clone(true);
  clone.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.material = Array.isArray(node.material) ? node.material.map((m) => m.clone()) : node.material.clone();
    }
  });
  return clone;
}

function Marker({ position, state, selected, zone, targets }: {
  position: THREE.Vector3Tuple;
  state: PartState;
  selected: boolean;
  zone: PartZone;
  targets: Map<THREE.Object3D, PartZone>;
}) {
  const visual = useRef<THREE.Mesh>(null);
  const reduced = useReducedMotion();
  const hit = useRef<THREE.Mesh>(null);

  useEffect(() => {
    const node = hit.current;
    if (!node) return;
    targets.set(node, zone);
    return () => {
      targets.delete(node);
    };
  }, [targets, zone]);

  useFrame(({ clock }) => {
    if (!visual.current) return;
    const scale = selected ? 1.45 + (reduced ? 0 : 0.15 * Math.sin(clock.elapsedTime * 4)) : 1;
    visual.current.scale.setScalar(scale);
  });

  return (
    <group position={position}>
      <mesh ref={visual}>
        <sphereGeometry args={[MARKER_RADIUS, 12, 8]} />
        <meshBasicMaterial color={stateStyle[state].sceneMarker} depthTest={false} transparent />
      </mesh>
      <mesh ref={hit} visible={false}>
        <sphereGeometry args={[HIT_RADIUS, 8, 6]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}

function CameraRig({ bodyType, car, selectedZone, orbit }: Pick<CarSceneProps, 'bodyType' | 'selectedZone' | 'orbit'> & { car: THREE.Object3D }) {
  const reduced = useReducedMotion();
  const spec = BODY_TYPES[bodyType];
  const aspect = useThree((state) => state.size.width / Math.max(state.size.height, 1));
  const lookAt = useRef(new THREE.Vector3(...spec.overview.target));
  const overview = useMemo(
    () => fitOverview(worldVertices(car), spec.overview, aspect, OVERVIEW_FILL),
    [car, spec, aspect],
  );
  const goal = useMemo(() => cameraPreset(spec, selectedZone, overview), [spec, selectedZone, overview]);
  const goalPosition = useMemo(() => new THREE.Vector3(...goal.position), [goal]);
  const goalTarget = useMemo(() => new THREE.Vector3(...goal.target), [goal]);
  const first = useRef(true);

  useEffect(() => {
    if (selectedZone === null) return;
    orbit.current.yaw = wrapAngle(orbit.current.yaw);
    orbit.current.settle = true;
  }, [selectedZone, orbit]);

  useFrame(({ camera }, delta) => {
    const lambda = reduced || first.current ? SNAP_LAMBDA : DAMP_LAMBDA;
    first.current = false;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, goalPosition.x, lambda, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, goalPosition.y, lambda, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, goalPosition.z, lambda, delta);
    lookAt.current.x = THREE.MathUtils.damp(lookAt.current.x, goalTarget.x, lambda, delta);
    lookAt.current.y = THREE.MathUtils.damp(lookAt.current.y, goalTarget.y, lambda, delta);
    lookAt.current.z = THREE.MathUtils.damp(lookAt.current.z, goalTarget.z, lambda, delta);
    camera.lookAt(lookAt.current);
    if (camera instanceof THREE.PerspectiveCamera && camera.fov !== goal.fov) {
      camera.fov = goal.fov;
      camera.updateProjectionMatrix();
    }
    if (orbit.current.settle) orbit.current.yaw = THREE.MathUtils.damp(orbit.current.yaw, 0, lambda, delta);
  });
  return null;
}

function PickBridge({ pickRef, targets }: { pickRef: RefObject<PickFn | null>; targets: ZoneTargets }) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  useEffect(() => {
    pickRef.current = (x, y) => {
      camera.updateMatrixWorld();
      return pickZone(x, y, size, camera, targets);
    };
    return () => {
      pickRef.current = null;
    };
  }, [pickRef, camera, size, targets]);
  return null;
}

export function CarScene({ bodyType, zones, selectedZone, orbit, pickRef, onReady, hoodOpen: hoodOpenProp, bayParts, look = 'ghost' }: CarSceneProps) {
  const spec = BODY_TYPES[bodyType];
  const reducedMotion = useReducedMotion();
  const gltf = useGLTF(Asset.fromModule(spec.model).uri);
  const car = useMemo(() => cloneCar(gltf.scene), [gltf.scene, look]);
  const hood = useMemo(() => applyCarMaterials(car, spec.hotspots, look), [car, spec, look]);
  const shadowSize = useMemo(() => {
    const size = new THREE.Box3().setFromObject(car).getSize(new THREE.Vector3());
    return { width: size.x * SHADOW_SPREAD, length: size.z * SHADOW_SPREAD, carLength: size.z };
  }, [car]);
  const hoodOpen = useRef(0);
  const hoodTarget = hoodOpenProp ?? (selectedZone && FRONT_BAY_ZONES.includes(selectedZone) ? 1 : 0);
  const group = useRef<THREE.Group>(null);
  const targets = useMemo(() => new Map<THREE.Object3D, PartZone>(), []);

  useEffect(() => onReady(), [onReady]);

  // wheels: the four wheel nodes are the hit targets for the 'wheels' zone and glow with the tyre state
  const wheelState = zones.wheels;
  useEffect(() => {
    const glow = wheelState !== undefined && GLOW_STATES.includes(wheelState);
    const nodes = spec.wheelNodes.flatMap((name) => car.getObjectByName(name) ?? []);
    nodes.forEach((node) => {
      targets.set(node, 'wheels');
      node.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          child.material.emissive.set(glow && wheelState ? stateStyle[wheelState].marker : '#000000');
          child.material.emissiveIntensity = glow ? 0.35 : 0;
        }
      });
    });
    return () => nodes.forEach((node) => targets.delete(node));
  }, [car, spec, targets, wheelState]);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y = orbit.current.yaw;
    if (hoodOpen.current === hoodTarget) return;
    hoodOpen.current = reducedMotion ? hoodTarget : THREE.MathUtils.damp(hoodOpen.current, hoodTarget, HOOD_LAMBDA, delta);
    if (Math.abs(hoodOpen.current - hoodTarget) < 0.005) hoodOpen.current = hoodTarget;
    hood?.setOpen(hoodOpen.current);
  });

  return (
    <>
      <CarLook />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.3} />
      <CameraRig bodyType={bodyType} car={car} selectedZone={selectedZone} orbit={orbit} />
      <PickBridge pickRef={pickRef} targets={targets} />
      <group ref={group}>
        {look !== 'ghost' && <ContactShadow width={shadowSize.width} length={shadowSize.length} />}
        <primitive object={car} />
        {bayParts && <EngineBayParts parts={bayParts} hotspots={spec.hotspots} selectedZone={selectedZone} targets={targets} carLength={shadowSize.carLength} />}
        <ZoneGlows spec={spec} zones={zones} orbit={orbit} />
        {MARKER_ZONES.map((zone) => {
          const state = zones[zone];
          return state ? (
            <Marker
              key={zone}
              zone={zone}
              state={state}
              selected={selectedZone === zone}
              position={[...zoneAnchor(spec, zone)]}
              targets={targets}
            />
          ) : null;
        })}
      </group>
    </>
  );
}
