import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, type LayoutChangeEvent } from 'react-native';
import {
  cancelAnimation, useDerivedValue, useReducedMotion, useSharedValue, withSpring, withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { usePanGesture } from 'react-native-gesture-handler';
import { haptics } from '@/lib/haptics';
import { sheetTuning, spring } from '@/theme/motion';
import { alongClose, decideRelease, isSideEdge, rubberBand, type SheetEdge } from './sheetPhysics';

const OFFSCREEN = 4000;
const ACTIVATE: [number, number] = [-8, 8];
const FAIL: [number, number] = [-24, 24];

export interface SheetApi {
  edge: SheetEdge;
  isMounted: boolean;
  mountKey: number;                   // changes on every fresh mount, so a reopen right after close remounts the node
  travel: SharedValue<number>;        // px along the closing direction: 0 open .. extent closed (down for bottom, left for left, right for right)
  extent: SharedValue<number>;        // sheet height (bottom) or width (left, right)
  progress: SharedValue<number>;      // 0 closed .. 1 open; drives backdrop and the stack depth effect
  fade: SharedValue<number>;          // reduced-motion opacity; 1 otherwise
  gesture: ReturnType<typeof usePanGesture>;
  onLayout: (e: LayoutChangeEvent) => void;
  open: () => void;
  close: () => void;
}

interface MountState {
  on: boolean;
  key: number;
}

export function useSheet(onClosed?: () => void, edge: SheetEdge = 'bottom'): SheetApi {
  const reduced = useReducedMotion();
  const side = isSideEdge(edge);
  const [mount, setMount] = useState<MountState>({ on: false, key: 0 });
  const extent = useSharedValue(0);
  const travel = useSharedValue(OFFSCREEN);
  const fade = useSharedValue(1);
  const startY = useSharedValue(0);
  const pastLine = useSharedValue(false);
  const closing = useSharedValue(false);
  const closed = useSharedValue(false);            // close animation finished, finishClose not yet run; readable synchronously from JS
  const mountedRef = useRef(false);                // JS-side truth, updated synchronously (state lags a frame)
  const pendingOpen = useRef(false);
  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;

  const progress = useDerivedValue(() => {
    const H = extent.value;
    if (H === 0) return 0;
    return (1 - Math.min(Math.max(travel.value / H, 0), 1)) * fade.value;   // reduced-motion close fades progress too
  });

  const unmount = useCallback(() => {
    mountedRef.current = false;
    setMount((m) => ({ on: false, key: m.key }));
    onClosedRef.current?.();
  }, []);

  const finishClose = useCallback(() => {
    if (closed.value) {
      unmount();
    } else {
      onClosedRef.current?.();                     // reopened in the frames before this ran: keep the new mount
    }
  }, [closed, unmount]);

  const animateClose = useCallback((velocity: number) => {
    'worklet';
    closing.value = true;
    const done = (finished?: boolean) => {
      'worklet';
      if (finished) {
        closed.value = true;                       // closing stays true until the next open(), so close() stays a no-op
        travel.value = OFFSCREEN;
        extent.value = 0;
        scheduleOnRN(finishClose);
      }
    };
    if (reduced) {
      fade.value = withTiming(0, { duration: sheetTuning.reducedFadeMs }, done);
    } else {
      travel.value = withSpring(extent.value, { ...spring.sheetClose, velocity }, done);
    }
  }, [reduced, finishClose, closing, closed, travel, extent, fade]);

  const close = useCallback(() => {
    if (closing.value || closed.value || !mountedRef.current) return;
    if (extent.value === 0) {                                          // closed before onLayout: nothing is on screen yet
      pendingOpen.current = false;
      unmount();
      return;
    }
    haptics.close();
    animateClose(0);
  }, [animateClose, closing, closed, extent, unmount]);

  const open = useCallback(() => {
    if (!mountedRef.current || closed.value) {                         // fresh mount (or the close already finished); onLayout starts the spring
      mountedRef.current = true;
      pendingOpen.current = true;
      closing.value = false;
      closed.value = false;
      setMount((m) => ({ on: true, key: m.key + 1 }));
      return;
    }
    if (!closing.value) return;                                        // already open
    cancelAnimation(travel);                                       // reopen while closing: grab it
    cancelAnimation(fade);
    closing.value = false;
    fade.value = 1;
    haptics.open();
    travel.value = withSpring(0, spring.sheetOpen);
  }, [closing, closed, travel, fade]);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const H = side ? e.nativeEvent.layout.width : e.nativeEvent.layout.height;
    extent.value = H;
    if (!pendingOpen.current) return;
    pendingOpen.current = false;
    haptics.open();
    if (reduced) {
      travel.value = 0;
      fade.value = 0;
      fade.value = withTiming(1, { duration: sheetTuning.reducedFadeMs });
    } else {
      fade.value = 1;
      travel.value = H;
      travel.value = withSpring(0, spring.sheetOpen);
    }
  }, [reduced, side, extent, travel, fade]);

  const gesture = usePanGesture({
    activeOffsetX: side ? ACTIVATE : undefined,
    activeOffsetY: side ? undefined : ACTIVATE,
    failOffsetX: side ? undefined : FAIL,
    failOffsetY: side ? FAIL : undefined,
    onActivate: () => {
      cancelAnimation(travel);
      cancelAnimation(fade);
      closing.value = false;                                          // grabbed mid-close: the sheet is open again
      fade.value = 1;
      startY.value = travel.value;
      pastLine.value = travel.value > extent.value * sheetTuning.dismissDistance;
    },
    onUpdate: (e) => {
      const y = rubberBand(startY.value + alongClose(edge, e.translationX, e.translationY));
      travel.value = y;
      const line = extent.value * sheetTuning.dismissDistance;
      const half = sheetTuning.thresholdHysteresis / 2;
      if (!pastLine.value && y > line + half) {
        pastLine.value = true;
        scheduleOnRN(haptics.threshold);
      } else if (pastLine.value && y < line - half) {
        pastLine.value = false;
        scheduleOnRN(haptics.threshold);
      }
    },
    onDeactivate: (e) => {
      if (e.canceled) {                                                // interrupted: settle open
        travel.value = withSpring(0, spring.sheetSnapBack);
        return;
      }
      const velocity = alongClose(edge, e.velocityX, e.velocityY);
      if (decideRelease(travel.value, velocity, extent.value)) {
        scheduleOnRN(haptics.close);
        animateClose(velocity);
      } else {
        scheduleOnRN(haptics.snapBack);
        travel.value = withSpring(0, { ...spring.sheetSnapBack, velocity });
      }
    },
  });

  useEffect(() => {
    if (!mount.on) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [mount.on, close]);

  return {
    edge, isMounted: mount.on, mountKey: mount.key, travel, extent, progress, fade, gesture, onLayout, open, close,
  };
}
