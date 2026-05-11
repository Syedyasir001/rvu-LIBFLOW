export const palette = {
  primary: '#2D2320',
  accent: '#B8865B',
  background: '#F5F0EB',
  surface: '#FFFFFF',
  text: '#2D2320',
  mutedText: '#8B7D75',
  success: '#4A7C59',
  danger: '#B84040',
  warning: '#C4903D',
  border: '#ECEAE7',
  primaryLight: '#EBE5DE',
  glass: 'rgba(245,240,235,0.75)',
  glassDark: 'rgba(45,35,32,0.7)',
} as const;

export const darkPalette = {
  primary: '#E8E2DC',
  accent: '#D4A373',
  background: '#1A1614',
  surface: '#2A2420',
  text: '#E8E2DC',
  mutedText: '#9C918A',
  success: '#6B9E7A',
  danger: '#C95A4A',
  warning: '#C4903D',
  border: '#4A423E',
  primaryLight: '#3A322E',
  glass: 'rgba(42,36,32,0.75)',
  glassDark: 'rgba(26,22,20,0.85)',
} as const;

export type ThemeColors = typeof palette;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const borderWidth = {
  thin: 0.5,
  default: 1,
} as const;
