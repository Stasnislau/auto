import type { PartState } from '@/domain/types';
import { colors, stateScale } from './colors';
import type { FeatherName } from './icons';

export interface StateStyle {
  tint: string;
  text: string;
  marker: string;
  sceneMarker: string;   // 3D hotspot dot: neutral grey unless the part needs attention
  icon: FeatherName;
  segments: number;      // life left on the 4-step meter when no wear ratio is given
  solid: boolean;        // urgent is the only state with a filled tag
}

export const METER_SEGMENTS = 4;

/** Highlight colour of a part on the visible side of the 3D car: green ok/new, yellow soon, red replace, dark red urgent. */
export const stateGlow: Record<PartState, string> = {
  new: colors.success,
  ok: colors.success,
  dueSoon: colors.warning,
  replace: colors.danger,
  urgent: stateScale.urgent,
};

export const stateStyle: Record<PartState, StateStyle> = {
  urgent: { tint: colors.brandPrimaryBorder, text: stateScale.urgentText, marker: stateScale.urgent, sceneMarker: stateScale.urgent, icon: 'alert-octagon', segments: 0, solid: true },
  replace: { tint: colors.brandPrimaryBorder, text: stateScale.tagText, marker: stateScale.replace, sceneMarker: stateScale.replace, icon: 'alert-triangle', segments: 1, solid: false },
  dueSoon: { tint: colors.brandPrimaryTint, text: stateScale.tagText, marker: stateScale.dueSoon, sceneMarker: stateScale.dueSoon, icon: 'clock', segments: 2, solid: false },
  ok: { tint: stateScale.tagSurface, text: stateScale.tagText, marker: stateScale.ok, sceneMarker: stateScale.new, icon: 'check', segments: 3, solid: false },
  new: { tint: stateScale.tagSurface, text: stateScale.tagText, marker: stateScale.new, sceneMarker: stateScale.new, icon: 'star', segments: 4, solid: false },
};
