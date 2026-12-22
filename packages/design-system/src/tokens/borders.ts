export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  full: 9999,
} as const;

export type BorderRadius = typeof borderRadius;

export const borders = {
  hairline: 0.5,
  thin: 1,
  medium: 2,
  thick: 3,
} as const;