import { STATE_RANK } from './ranking';
import type { EvaluatedPart, PartState, PartZone } from './types';

export function zoneStates(parts: readonly EvaluatedPart[]): Partial<Record<PartZone, PartState>> {
  const result: Partial<Record<PartZone, PartState>> = {};
  for (const part of parts) {
    const zone = part.type.zone;
    const current = result[zone];
    if (current === undefined || STATE_RANK[part.state] > STATE_RANK[current]) result[zone] = part.state;
  }
  return result;
}

export function nextPartInZone(
  sorted: readonly EvaluatedPart[],
  zone: PartZone,
  currentPartId: string | null,
): EvaluatedPart | null {
  const inZone = sorted.filter((part) => part.type.zone === zone);
  if (inZone.length === 0) return null;
  const index = inZone.findIndex((part) => part.installed.id === currentPartId);
  return index === -1 ? inZone[0] : inZone[(index + 1) % inZone.length];
}
