import { WHEEL_NODES, type BodyTypeSpec } from './types';

export const sedan: BodyTypeSpec = {
  model: require('../../../assets/models/sedan.glb'),
  wheelNodes: WHEEL_NODES,
  hotspots: {
    brakes: [0.64, 0.3, 0.66],
    suspension: [0.7, 0.64, 0.66],
    engine: [0, 0.79, 0.85],
    filters: [-0.4, 0.785, 0.88],
    battery: [0.4, 0.785, 0.88],
    wipers: [0, 0.85, 0.58],
  },
  wheelFocus: [0.58, 0.3, 0.66],
  overview: { position: [3.17, 3.46, 5.49], target: [0, 0.5, 0], fov: 35 },
};
