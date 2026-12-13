export const palette = {
  orange: {
    50: '#FFF4EB',
    100: '#FFD4B3',
    200: '#FED7AA',
    400: '#FF8A3D',
    500: '#EA580C',
    600: '#C2410C',
  },
  navy: {
    900: '#151F31',
    800: '#1B2431',
    700: '#232E40',
    600: '#2C394D',
    300: '#CDD7DE',
  },
  grey: {
    50: '#FAFAFA', 100: '#F2F2F4', 200: '#E4E4E8', 300: '#C9C9D1', 400: '#AEAFBA',
    500: '#9394A3', 600: '#78798C', 700: '#5D5E75', 800: '#42445E', 900: '#272947',
  },
} as const;

export const colors = {
  brandPrimary: '#EA580C',
  brandPrimaryPressed: '#C2410C',
  brandPrimaryHover: '#D64C0C',
  brandPrimaryTint: '#FFF4EB',
  brandPrimaryBorder: '#FED7AA',
  brandSecondary: '#1B2431',
  background: '#FFFFFF',
  surface: '#F2F2F4',
  surfaceRaised: '#FFFFFF',
  textPrimary: '#1B2431',
  textSecondary: '#5D5E75',
  textMuted: '#78798C',
  textOnPrimary: '#FFFFFF',
  border: '#E4E4E8',
  borderStrong: '#C9C9D1',
  success: '#34A853', successText: '#1E7B38', successTint: '#E6F4EA',
  warning: '#F5B301', warningText: '#8A5300', warningTint: '#FFF4D6',
  danger: '#DC2626', dangerText: '#C5221F', dangerTint: '#FDE8E6',
  info: '#227093', infoText: '#227093', infoTint: '#E3F0F5',
  scrim: 'rgba(27,36,49,0.45)',
  scrimBase: '#000000',
} as const;

// Part states: one severity scale (navy -> orange -> rust), not five hues.
export const stateScale = {
  new: '#78798C',
  ok: '#1B2431',
  dueSoon: '#EA580C',
  replace: '#C2410C',
  urgent: '#7C2D12',
  trackOnLight: '#C9C9D1',
  tagSurface: '#F2F2F4',
  tagText: '#1B2431',
  urgentText: '#FFFFFF',
} as const;

export const chart = {
  line: '#EA580C',
  lineFill: 'rgba(234,88,12,0.12)',
  gridLine: '#E4E4E8',
  axisLabel: '#78798C',
  barPrimary: '#EA580C',
  barSecondary: '#1B2431',
  barMuted: '#E4E4E8',
  gaugeTrack: '#F2F2F4',
  gaugeTrackVisible: '#E4E4E8',
  gaugeFill: '#EA580C',
  gaugeFillOk: '#34A853',
  gaugeFillWarn: '#F5B301',
  gaugeFillBad: '#DC2626',
  gaugeNeedle: '#1B2431',
} as const;
