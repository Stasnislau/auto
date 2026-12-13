import type { Vec3 } from '@/data/bodyTypes';

/** The Kenney car models are stylised; the real hatchback/sedan/SUV they stand for is about this long. */
export const REAL_CAR_LENGTH_M = 4.2;

/** Longest side of each part as it is in real life, metres. */
export const PART_SIZE_M: Readonly<Record<string, number>> = {
  'battery-12v': 0.28,
  'engine-oil-service': 0.25,
  'timing-belt-kit': 0.3,
  'spark-plugs': 0.18,
  'air-filter': 0.3,
  'cabin-filter': 0.25,
  'fuel-filter': 0.15,
  wipers: 0.55,
};

const GAP_M = 0.04;

/** Scene size of a part (longest side) for a car model `carLength` units long; 0 for a part without a known size. */
export function partSize(partKey: string, carLength: number): number {
  return (PART_SIZE_M[partKey] ?? 0) * (carLength / REAL_CAR_LENGTH_M);
}

/**
 * Positions for parts that share one zone: the first at the anchor, each next one behind it (towards the
 * back of the car) far enough that their footprints, `sizes` long on a side, do not touch.
 */
export function layoutZone(anchor: Vec3, sizes: readonly number[], carLength: number): Vec3[] {
  const gap = GAP_M * (carLength / REAL_CAR_LENGTH_M);
  let z = anchor[2];
  return sizes.map((size, i) => {
    if (i > 0) z -= (sizes[i - 1] + size) / 2 + gap;
    return [anchor[0], anchor[1], z];
  });
}
