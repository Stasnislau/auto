import type { Garage } from '@/domain/types';
import { addCar, type AddCarRequest } from './garageAdd';
import { applyCarEdit, type CarEditRequest } from './garageEdit';

export type InspectMode = '3d' | 'list';

export interface GarageState {
  garage: Garage;                    // in-memory, changed by editCar; not persisted
  carId: string;
  mileageOffsetKm: number;
  selectedPartId: string | null;     // shared selection: 3D, list and sheet
  inspectMode: InspectMode;
  glFailed: boolean;
}

export type GarageAction =
  | { type: 'selectCar'; carId: string }
  | { type: 'setMileageOffset'; offsetKm: number }
  | { type: 'editCar'; request: CarEditRequest }
  | { type: 'addCar'; request: AddCarRequest }
  | { type: 'selectPart'; partId: string | null }
  | { type: 'setInspectMode'; mode: InspectMode }
  | { type: 'glFailed' }
  | { type: 'retryGl' };

export const INITIAL_CAR_ID = 'oct3-20tdi';

export function initialGarageState(inspectMode: InspectMode, garage: Garage): GarageState {
  return { garage, carId: INITIAL_CAR_ID, mileageOffsetKm: 0, selectedPartId: null, inspectMode, glFailed: false };
}

export function garageReducer(state: GarageState, action: GarageAction): GarageState {
  switch (action.type) {
    case 'selectCar':
      return { ...state, carId: action.carId, selectedPartId: null, mileageOffsetKm: 0 };
    case 'setMileageOffset':
      return { ...state, mileageOffsetKm: action.offsetKm };
    case 'editCar': {
      const garage = applyCarEdit(state.garage, action.request);
      return garage ? { ...state, garage } : state;
    }
    case 'addCar': {
      const added = addCar(state.garage, action.request);
      return added ? { ...state, garage: added.garage, carId: added.carId, selectedPartId: null, mileageOffsetKm: 0 } : state;
    }
    case 'selectPart':
      return { ...state, selectedPartId: action.partId };
    case 'setInspectMode':
      if (action.mode === '3d' && state.glFailed) return { ...state, glFailed: false, inspectMode: '3d' };
      return { ...state, inspectMode: action.mode };
    case 'glFailed':
      return { ...state, glFailed: true, inspectMode: 'list' };
    case 'retryGl':
      return { ...state, glFailed: false, inspectMode: '3d' };
  }
}
