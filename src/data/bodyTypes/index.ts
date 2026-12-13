import type { BodyType } from '../../domain/types';
import type { BodyTypeSpec } from './types';
import { hatchback } from './hatchback';
import { sedan } from './sedan';
import { suv } from './suv';

export type { BodyTypeSpec, CameraPreset, Vec3 } from './types';

export const BODY_TYPES: Record<BodyType, BodyTypeSpec> = { hatchback, sedan, suv };
