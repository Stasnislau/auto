import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useThree } from '@react-three/fiber/native';

export const TONE_EXPOSURE = 1;
export const ENV_INTENSITY = 0.6;

/** Tone mapping, sRGB output and a PMREM room environment (no HDR download) for the whole scene. */
export function CarLook() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = TONE_EXPOSURE;
    gl.outputColorSpace = THREE.SRGBColorSpace;
  }, [gl]);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    room.dispose();
    pmrem.dispose();
    scene.environment = target.texture;
    scene.environmentIntensity = ENV_INTENSITY;
    return () => {
      scene.environment = null;
      target.dispose();
    };
  }, [gl, scene]);

  return null;
}

const SHADOW_SIZE = 64;
const SHADOW_OPACITY = 0.45;

/** Radial alpha falloff as raw pixels: no 2D canvas on native. */
export function contactShadowPixels(size: number, opacity: number): Uint8Array {
  const data = new Uint8Array(size * size * 4);
  const half = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r = Math.min(1, Math.hypot(x - half, y - half) / half);
      const falloff = (1 - r) * (1 - r);
      data[(y * size + x) * 4 + 3] = Math.round(255 * opacity * falloff);
    }
  }
  return data;
}

/** Soft blob under the car; no shadow maps. Lives inside the car group so it turns with it. */
export function ContactShadow({ width, length }: { width: number; length: number }) {
  const texture = useMemo(() => {
    const tex = new THREE.DataTexture(contactShadowPixels(SHADOW_SIZE, SHADOW_OPACITY), SHADOW_SIZE, SHADOW_SIZE, THREE.RGBAFormat);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} renderOrder={-1}>
      <planeGeometry args={[width, length]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
