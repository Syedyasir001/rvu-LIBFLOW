export const palette = {
  primary: '#0A2540',  // Updated to match colors.ts
  accent: '#d0a863',
  background: '#F5F7FA',  // Updated to match colors.ts
  surface: '#FFFFFF',
  text: '#1F2D3D',  // Updated to match colors.ts
  mutedText: '#6B7280',
  success: '#2E7D32',
  danger: '#C62828',
  border: '#E5E7EB',
  glass: 'rgba(255,255,255,0.7)',  // Fixed: removed spaces
  glassDark: 'rgba(35,48,57,0.7)',  // Fixed: removed spaces
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radius = {
  md: 12,
  lg: 16,
} as const;
