// Design tokens - Single source of truth for all visual design decisions
// Based on MOBILE_UX_SPECIFICATION.md

export const colors = {
  // Dark theme (primary)
  dark: {
    background: '#0A0A0A',       // Near-black
    surface: '#1A1A1A',          // Charcoal
    surfaceElevated: '#242424',  // Elevated charcoal
    primary: '#BB86FC',          // Electric violet
    primaryVariant: '#9B59B6',   // Darker violet
    secondary: '#00BCD4',        // Cyan accent
    onPrimary: '#0A0A0A',        // Near-black on primary
    onSurface: '#F5F5F5',        // Warm white
    onSurfaceVariant: '#B0B0B0', // Muted white
    outline: '#333333',          // Subtle border
    success: '#4CAF50',          // Green
    warning: '#FF9800',          // Orange
    error: '#F44336',            // Red
    inverseSurface: '#F5F5F5',
    inverseOnSurface: '#0A0A0A',
  },

  // Light theme
  light: {
    background: '#FFFFFF',
    surface: '#F5F5F5',
    surfaceElevated: '#FFFFFF',
    primary: '#6A0DAD',          // Electric violet (darker for light bg)
    primaryVariant: '#9B59B6',
    secondary: '#00BCD4',
    onPrimary: '#FFFFFF',
    onSurface: '#121212',
    onSurfaceVariant: '#666666',
    outline: '#E0E0E0',
    success: '#4CAF50',
    warning: '#FF9800',
    error: '#F44336',
    inverseSurface: '#121212',
    inverseOnSurface: '#FFFFFF',
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
} as const;

export const typography = {
  fontFamily: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semiBold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
    display: 'Geist_700Bold',
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    display: 32,
  },
  lineHeight: {
    xs: 16,
    sm: 20,
    md: 24,
    lg: 26,
    xl: 28,
    xxl: 32,
    display: 40,
  },
  fontWeight: {
    regular: '400',
    medium: '500',
    semiBold: '600',
    bold: '700',
  },
} as const;

export const shadows = {
  dark: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.4,
      shadowRadius: 16,
      elevation: 8,
    },
  },
  light: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 8,
    },
  },
} as const;

export const breakpoints = {
  sm: 320,
  md: 375,
  lg: 428,
  xl: 768,
} as const;

export const animation = {
  duration: {
    instant: 0,
    fast: 150,
    normal: 250,
    slow: 350,
    slower: 500,
    cinematic: 800,
  },
  easing: {
    linear: 'linear',
    easeOut: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    easeIn: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
  },
  spring: {
    gentle: { damping: 20, stiffness: 150 },
    wobbly: { damping: 10, stiffness: 180 },
    stiff: { damping: 25, stiffness: 300 },
    bouncy: { damping: 8, stiffness: 120 },
    smooth: { damping: 15, stiffness: 100 },
  },
  stagger: {
    fast: 50,
    normal: 80,
    slow: 120,
  },
  // Micro-interaction durations (ms)
  micro: {
    tap: 80,
    press: 120,
    hover: 150,
    focus: 100,
    ripple: 300,
  },
} as const;

export const iconSizes = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 28,
  xl: 32,
} as const;

export const touchTargets = {
  minimum: 44, // iOS HIG minimum
  comfortable: 48, // Material Design recommended
} as const;

export type ColorScheme = 'dark' | 'light';
export type Spacing = keyof typeof spacing;
export type BorderRadius = keyof typeof borderRadius;
export type FontSize = keyof typeof typography.fontSize;
export type ShadowLevel = 'sm' | 'md' | 'lg';