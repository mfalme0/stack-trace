export const colors = {
  background: {
    primary: '#0A0A0A',
    secondary: '#141414',
    tertiary: '#1E1E1E',
    elevated: '#242424',
  },
  surface: {
    primary: '#1A1A1A',
    secondary: '#222222',
    tertiary: '#2A2A2A',
    overlay: 'rgba(0, 0, 0, 0.6)',
  },
  border: {
    primary: '#2A2A2A',
    secondary: '#333333',
    focus: '#BB86FC',
  },
  text: {
    primary: '#F5F5F5',
    secondary: '#B0B0B0',
    tertiary: '#808080',
    inverse: '#0A0A0A',
    link: '#BB86FC',
  },
  accent: {
    primary: '#BB86FC',
    secondary: '#9D6BDD',
    tertiary: '#7C4DFF',
    muted: 'rgba(187, 134, 252, 0.15)',
  },
  semantic: {
    success: {
      primary: '#00E676',
      background: 'rgba(0, 230, 118, 0.1)',
      border: 'rgba(0, 230, 118, 0.3)',
    },
    warning: {
      primary: '#FFD600',
      background: 'rgba(255, 214, 0, 0.1)',
      border: 'rgba(255, 214, 0, 0.3)',
    },
    danger: {
      primary: '#FF5252',
      background: 'rgba(255, 82, 82, 0.1)',
      border: 'rgba(255, 82, 82, 0.3)',
    },
    info: {
      primary: '#2979FF',
      background: 'rgba(41, 121, 255, 0.1)',
      border: 'rgba(41, 121, 255, 0.3)',
    },
  },
} as const;

export type Colors = typeof colors;

export const lightColors = {
  background: {
    primary: '#FAFAFA',
    secondary: '#F5F5F5',
    tertiary: '#EEEEEE',
    elevated: '#FFFFFF',
  },
  surface: {
    primary: '#FFFFFF',
    secondary: '#F5F5F5',
    tertiary: '#EEEEEE',
    overlay: 'rgba(0, 0, 0, 0.4)',
  },
  border: {
    primary: '#E0E0E0',
    secondary: '#CCCCCC',
    focus: '#7C4DFF',
  },
  text: {
    primary: '#1A1A1A',
    secondary: '#4A4A4A',
    tertiary: '#757575',
    inverse: '#FAFAFA',
    link: '#7C4DFF',
  },
  accent: {
    primary: '#7C4DFF',
    secondary: '#6B3FD9',
    tertiary: '#5C35C9',
    muted: 'rgba(124, 77, 255, 0.15)',
  },
  semantic: {
    success: {
      primary: '#00C853',
      background: 'rgba(0, 200, 83, 0.1)',
      border: 'rgba(0, 200, 83, 0.3)',
    },
    warning: {
      primary: '#FFAB00',
      background: 'rgba(255, 171, 0, 0.1)',
      border: 'rgba(255, 171, 0, 0.3)',
    },
    danger: {
      primary: '#D32F2F',
      background: 'rgba(211, 47, 47, 0.1)',
      border: 'rgba(211, 47, 47, 0.3)',
    },
    info: {
      primary: '#1976D2',
      background: 'rgba(25, 118, 210, 0.1)',
      border: 'rgba(25, 118, 210, 0.3)',
    },
  },
} as const;