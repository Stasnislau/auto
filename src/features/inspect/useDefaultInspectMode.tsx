import * as Device from 'expo-device';
import type { InspectMode } from '@/state/garageReducer';

export interface DeviceInfo {
  totalMemory: number | null;
  deviceYearClass: number | null;
}

const WEAK_MEMORY_BYTES = 3 * 1024 ** 3;
const WEAK_YEAR_CLASS = 2019;

/** List mode on weak devices; unknown (null) values do not count as weak. */
export function pickInspectMode({ totalMemory, deviceYearClass }: DeviceInfo): InspectMode {
  const lowMemory = totalMemory !== null && totalMemory < WEAK_MEMORY_BYTES;
  const oldDevice = deviceYearClass !== null && deviceYearClass < WEAK_YEAR_CLASS;
  return lowMemory || oldDevice ? 'list' : '3d';
}

/** Synchronous: expo-device values are constants. GarageProvider uses it for the initial inspectMode. */
export function defaultInspectMode(): InspectMode {
  return pickInspectMode({ totalMemory: Device.totalMemory, deviceYearClass: Device.deviceYearClass });
}

export function useDefaultInspectMode(): InspectMode {
  return defaultInspectMode();
}
