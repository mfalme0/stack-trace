export const fontFamilies = {
  sans: 'Inter',
  display: 'Geist',
  mono: 'JetBrains Mono',
} as const;

export const fontSizes = {
  'display-lg': { size: 32, lineHeight: 40, weight: '700' as const, letterSpacing: -0.64 },
  'display-md': { size: 28, lineHeight: 36, weight: '700' as const, letterSpacing: -0.28 },
  'display-sm': { size: 24, lineHeight: 32, weight: '600' as const, letterSpacing: 0 },
  'heading-lg': { size: 20, lineHeight: 28, weight: '600' as const, letterSpacing: 0 },
  'heading-md': { size: 18, lineHeight: 26, weight: '600' as const, letterSpacing: 0 },
  'heading-sm': { size: 16, lineHeight: 24, weight: '600' as const, letterSpacing: 0 },
  'body-lg': { size: 16, lineHeight: 24, weight: '400' as const, letterSpacing: 0 },
  'body-md': { size: 14, lineHeight: 22, weight: '400' as const, letterSpacing: 0 },
  'body-sm': { size: 12, lineHeight: 18, weight: '400' as const, letterSpacing: 0 },
  caption: { size: 11, lineHeight: 16, weight: '500' as const, letterSpacing: 0.22 },
  button: { size: 14, lineHeight: 20, weight: '600' as const, letterSpacing: 0.28 },
} as const;

export type FontSizes = typeof fontSizes;

export const fontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
} as const;