export const fontFamily = {
  regular: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  semibold: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
} as const;

/**
 * Montserrat is wide and heavy, so hierarchy comes from size and colour, not from 700.
 * Headings sit at semibold, running text at regular, figures at semibold with tabular numerals (see Text).
 * Seven sizes: 48, 32, 24, 18, 15, 13, 12. Tracking only goes negative on 18px and up.
 */
export const type = {
  display: { fontFamily: fontFamily.semibold, fontSize: 32, lineHeight: 38, letterSpacing: -0.6 },
  title: { fontFamily: fontFamily.semibold, fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  heading: { fontFamily: fontFamily.semibold, fontSize: 18, lineHeight: 24, letterSpacing: -0.1 },
  body: { fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  bodyStrong: { fontFamily: fontFamily.semibold, fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  caption: { fontFamily: fontFamily.medium, fontSize: 12, lineHeight: 16, letterSpacing: 0.1 },
  label: { fontFamily: fontFamily.semibold, fontSize: 13, lineHeight: 18, letterSpacing: 0.1 },
  overline: { fontFamily: fontFamily.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
  number: { fontFamily: fontFamily.semibold, fontSize: 32, lineHeight: 36, letterSpacing: -0.6 },
  numberLg: { fontFamily: fontFamily.semibold, fontSize: 48, lineHeight: 52, letterSpacing: -1.2 },
} as const;
