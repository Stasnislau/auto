import { WHEEL_NODES, type BodyTypeSpec } from './types';

export const hatchback: BodyTypeSpec = {
  model: require('../../../assets/models/hatchback-sports.glb'),
  wheelNodes: WHEEL_NODES,
  hotspots: {
    brakes: [0.66, 0.3, 0.81],
    suspension: [0.7, 0.66, 0.81],
    engine: [0, 0.76, 0.95],
    filters: [-0.3, 0.76, 0.95],
    battery: [0.3, 0.76, 0.95],
    wipers: [0, 0.86, 0.6],
  },
  wheelFocus: [0.43, 0.3, 0.81],
  overview: { position: [4.7, 4.6, 8.0], target: [0.1, 0.5, 0.15], fov: 35 },
};
