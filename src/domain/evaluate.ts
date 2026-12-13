import { computeWear, partState } from './wear';
import type { EvaluatedPart, Garage, ISODate } from './types';

export function evaluateCar(garage: Garage, carId: string, mileageKm: number, today: ISODate): EvaluatedPart[] {
  if (!garage.cars.some((car) => car.id === carId)) throw new Error(`Unknown car ${carId}`);
  return garage.installed
    .filter((installed) => installed.carId === carId)
    .map((installed) => {
      const spec = garage.specs.find((s) => s.id === installed.partSpecId);
      if (!spec) throw new Error(`Installed part ${installed.id} references unknown spec ${installed.partSpecId}`);
      if (spec.carId !== installed.carId) {
        throw new Error(`Installed part ${installed.id} is on car ${installed.carId} but spec ${spec.id} is for car ${spec.carId}`);
      }
      const type = garage.partTypes.find((t) => t.partKey === spec.partKey);
      if (!type) throw new Error(`Spec ${spec.id} references unknown part type ${spec.partKey}`);
      const wear = computeWear(spec, installed, mileageKm, today);
      return { installed, spec, type, wear, state: partState(wear.ratio, spec.criticality) };
    });
}
