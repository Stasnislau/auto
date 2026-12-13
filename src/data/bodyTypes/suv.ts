import { WHEEL_NODES, type BodyTypeSpec } from './types';

export const suv: BodyTypeSpec = {
  model: require('../../../assets/models/suv.glb'),
  wheelNodes: WHEEL_NODES,
  hotspots: {
    brakes: [0.64, 0.3, 0.76],
    suspension: [0.62, 0.68, 0.76],
    engine: [0, 0.83, 0.95],
    filters: [0.4, 0.83, 0.95],
    battery: [-0.4, 0.83, 0.95],
    wipers: [0, 0.86, 0.68],
  },
  wheelFocus: [0.5, 0.3, 0.76],
  overview: { position: [4.0, 3.2, 6.9], target: [0, 0.6, 0.1], fov: 35 },
};
