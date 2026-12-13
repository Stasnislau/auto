import type { PartZone } from '../domain/types';

export const ZONE_IMAGES: Record<PartZone, number> = {
  wheels: require('../../assets/images/zones/wheels.png'),
  brakes: require('../../assets/images/zones/brakes.png'),
  engine: require('../../assets/images/zones/engine.png'),
  filters: require('../../assets/images/zones/filters.png'),
  battery: require('../../assets/images/zones/battery.png'),
  wipers: require('../../assets/images/zones/wipers.png'),
  suspension: require('../../assets/images/zones/suspension.png'),
};
