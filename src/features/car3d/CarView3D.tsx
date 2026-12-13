import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useExclusiveGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import { Canvas } from '@react-three/fiber/native';
import { pl } from '@/copy/pl';
import { Button } from '@/components/Button';
import { Loader } from '@/components/Loader';
import type { BodyType, PartState, PartZone } from '@/domain/types';
import { haptics } from '@/lib/haptics';
import { colors } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { BODY_TYPES } from '@/data/bodyTypes';
import { hoodOpenFor } from './cameraFocus';
import type { BayPart } from './EngineBayParts';
import type { CarLookName } from './carMaterials';
import { CarScene, type OrbitState, type PickFn } from './CarScene';
import { GlErrorBoundary } from './GlErrorBoundary';

export interface CarView3DProps {
  bodyType: BodyType;
  zones: Partial<Record<PartZone, PartState>>;
  selectedZone: PartZone | null;
  onZonePress: (zone: PartZone) => void;
  /** Tap on empty space while a zone is selected (return to the overview). */
  onBackgroundPress?: () => void;
  /** The parts the car actually has; each is shown under the hood at its zone's hotspot. */
  bayParts?: readonly BayPart[];
  /** Shown as a floating button while a part is selected; opens that part's sheet. */
  onOpenDetails?: () => void;
  look?: CarLookName;
  onGlError: (error: Error) => void;
  accessibilityLabel: string;
  /** Starting turn of the car about the vertical axis, radians (dev and screenshots). */
  initialYaw?: number;
}

const ORBIT_RADIANS_PER_PX = 0.01;
const TOUCH_SLOP = 16; // a finger moves a few px during a tap; below this it is a tap, above it an orbit drag

export function CarView3D({ bodyType, zones, selectedZone, onZonePress, onBackgroundPress, bayParts, onOpenDetails, look, onGlError, accessibilityLabel, initialYaw = 0 }: CarView3DProps) {
  const orbit = useRef<OrbitState>({ yaw: initialYaw, settle: false });
  const pickRef = useRef<PickFn | null>(null);
  const [ready, setReady] = useState(false);
  const [mountScene, setMountScene] = useState(false);
  // let the loader paint first: the GLB parse blocks the JS thread, so mounting the canvas in the same frame hides the loader
  useEffect(() => {
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setMountScene(true)));
    return () => cancelAnimationFrame(frame);
  }, []);
  const onReady = useCallback(() => setReady(true), []);

  const pan = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-TOUCH_SLOP, TOUCH_SLOP],
    onUpdate: (e) => {
      orbit.current.settle = false;
      orbit.current.yaw += e.changeX * ORBIT_RADIANS_PER_PX;
    },
  });
  const tap = useTapGesture({
    runOnJS: true,
    maxDistance: TOUCH_SLOP,
    onDeactivate: (e) => {
      if (e.canceled) return;
      const zone = pickRef.current?.(e.x, e.y) ?? null;
      if (!zone) {
        if (selectedZone) onBackgroundPress?.();
        return;
      }
      haptics.tap();
      onZonePress(zone);
    },
  });
  const gesture = useExclusiveGestures(tap, pan);

  return (
    <View style={styles.frame} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <GestureDetector gesture={gesture}>
        <View style={StyleSheet.absoluteFill} collapsable={false}>
          {mountScene ? (
          <GlErrorBoundary onError={onGlError}>
            <Canvas camera={{ position: [...BODY_TYPES[bodyType].overview.position], fov: BODY_TYPES[bodyType].overview.fov }}>
              <Suspense fallback={null}>
                <CarScene
                  bodyType={bodyType}
                  zones={zones}
                  selectedZone={selectedZone}
                  orbit={orbit}
                  pickRef={pickRef}
                  onReady={onReady}
                  hoodOpen={hoodOpenFor(selectedZone)}
                  look={look}
                  bayParts={bayParts}
                />
              </Suspense>
            </Canvas>
          </GlErrorBoundary>
          ) : null}
        </View>
      </GestureDetector>
      {selectedZone && onOpenDetails && (
        <View style={styles.details}>
          {onBackgroundPress ? <Button label={pl.inspect.wholeCar} size="sm" variant="secondary" icon="arrow-left" onPress={onBackgroundPress} /> : null}
          <Button label={pl.inspect.partDetails} size="sm" onPress={onOpenDetails} />
        </View>
      )}
      {!ready && <Loader label={pl.inspect.loading} />}
    </View>
  );
}

const styles = StyleSheet.create({
  details: { position: 'absolute', bottom: space[4], alignSelf: 'center', flexDirection: 'row', gap: space[2] },
  frame: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' },
});
