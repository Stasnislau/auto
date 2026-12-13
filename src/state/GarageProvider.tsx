import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from 'react';
import { loadGarage } from '@/data/garage';
import { DEMO_TODAY } from '@/domain/dates';
import { evaluateCar } from '@/domain/evaluate';
import { attentionParts, pickNextAction, sortByUrgency, summarizeHealth, type AttentionPart } from '@/domain/ranking';
import type { Car, EvaluatedPart, Garage, HealthSummary, NextAction, PartState, PartZone } from '@/domain/types';
import { zoneStates } from '@/domain/zones';
import { defaultInspectMode } from '@/features/inspect/useDefaultInspectMode';
import { garageReducer, initialGarageState, type GarageAction, type GarageState } from './garageReducer';

export interface GarageView {
  state: GarageState;
  dispatch: Dispatch<GarageAction>;
  garage: Garage;
  car: Car;
  mileageKm: number;                 // car.mileageKm + offset
  parts: EvaluatedPart[];            // sorted by urgency
  next: NextAction;
  attention: AttentionPart[];        // urgent/replace/dueSoon parts in hero order; [0] is next.part
  health: HealthSummary;
  zones: Partial<Record<PartZone, PartState>>;
}

const GarageContext = createContext<GarageView | null>(null);

export function GarageProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(garageReducer, undefined, () => initialGarageState(defaultInspectMode(), loadGarage()));
  const { garage, carId, mileageOffsetKm } = state;

  const derived = useMemo(() => {
    const car = garage.cars.find((c) => c.id === carId);
    if (!car) throw new Error(`Unknown car ${carId}`);
    const mileageKm = car.mileageKm + mileageOffsetKm;
    const parts = sortByUrgency(evaluateCar(garage, carId, mileageKm, DEMO_TODAY));
    return {
      car,
      mileageKm,
      parts,
      next: pickNextAction(parts),
      attention: attentionParts(parts),
      health: summarizeHealth(parts),
      zones: zoneStates(parts),
    };
  }, [garage, carId, mileageOffsetKm]);

  const value = useMemo<GarageView>(() => ({ state, dispatch, garage, ...derived }), [state, garage, derived]);

  return <GarageContext.Provider value={value}>{children}</GarageContext.Provider>;
}

export function useGarage(): GarageView {
  const value = useContext(GarageContext);
  if (!value) throw new Error('useGarage must be used inside GarageProvider');
  return value;
}
