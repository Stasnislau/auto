/** Engine-bay GLB per partKey (13 parts); a partKey without a model is not drawn in the bay. */
export const PART_MODELS: Record<string, number> = {
  'air-filter': require('../../assets/models/parts/air-filter.glb'),
  'battery-12v': require('../../assets/models/parts/battery-12v.glb'),
  'brake-discs-front': require('../../assets/models/parts/brake-discs-front.glb'),
  'brake-fluid': require('../../assets/models/parts/brake-fluid.glb'),
  'brake-pads-front': require('../../assets/models/parts/brake-pads-front.glb'),
  'cabin-filter': require('../../assets/models/parts/cabin-filter.glb'),
  'engine-oil-service': require('../../assets/models/parts/engine-oil-service.glb'),
  'fuel-filter': require('../../assets/models/parts/fuel-filter.glb'),
  'shock-front': require('../../assets/models/parts/shock-front.glb'),
  'spark-plugs': require('../../assets/models/parts/spark-plugs.glb'),
  'timing-belt-kit': require('../../assets/models/parts/timing-belt-kit.glb'),
  'tyres': require('../../assets/models/parts/tyres.glb'),
  'wipers': require('../../assets/models/parts/wipers.glb'),
};
