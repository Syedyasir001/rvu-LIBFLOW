import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

import { palette, darkPalette } from '../constants/theme';

export type AppColorScheme = 'light' | 'dark';

export function createPaperTheme(scheme: AppColorScheme = 'light') {
  const colors = scheme === 'dark' ? darkPalette : palette;
  const base = scheme === 'dark' ? MD3DarkTheme : MD3LightTheme;

  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      secondary: colors.accent,
      background: colors.background,
      surface: colors.surface,
      text: colors.text,
      onSurface: colors.text,
      onSurfaceVariant: colors.mutedText,
      outline: colors.border,
      surfaceVariant: colors.glass,
      error: colors.danger,
    },
  };
}

export const paperTheme = createPaperTheme('light');
export const paperDarkTheme = createPaperTheme('dark');

export const appColors = palette;
