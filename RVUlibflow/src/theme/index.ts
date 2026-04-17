import { MD3LightTheme } from 'react-native-paper';

import { palette } from '../constants/theme';

export const appColors = {
  primary: palette.primary,
  secondary: palette.text,
  background: palette.background,
  surface: palette.surface,
  text: palette.text,
  mutedText: palette.mutedText,
  success: palette.success,
  danger: palette.danger,
  border: palette.border,
  accent: palette.accent,
  glass: palette.glass,
  glassDark: palette.glassDark,
};

export const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: appColors.primary,
    secondary: appColors.secondary,
    background: appColors.background,
    surface: appColors.surface,
    text: appColors.text,
    accent: appColors.accent,
    border: appColors.border,
  },
};
