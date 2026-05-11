import { Platform, TextStyle } from 'react-native';

const fontFamily = Platform.select({
  ios: {
    display: 'Playfair Display',
    body: 'DM Sans',
    mono: 'JetBrains Mono',
  },
  android: {
    display: 'PlayfairDisplay',
    body: 'DMSans',
    mono: 'JetBrainsMono',
  },
  default: {
    display: 'serif' as const,
    body: 'sans-serif' as const,
    mono: 'monospace' as const,
  },
});

export const fonts = {
  display: { fontFamily: fontFamily.display, fontWeight: '700' as TextStyle['fontWeight'], letterSpacing: -0.5 },
  heading: { fontFamily: fontFamily.display, fontWeight: '600' as TextStyle['fontWeight'], letterSpacing: -0.3 },
  body: { fontFamily: fontFamily.body, fontWeight: '400' as TextStyle['fontWeight'] },
  bodyMedium: { fontFamily: fontFamily.body, fontWeight: '500' as TextStyle['fontWeight'] },
  bodyBold: { fontFamily: fontFamily.body, fontWeight: '700' as TextStyle['fontWeight'] },
  mono: { fontFamily: fontFamily.mono, fontWeight: '400' as TextStyle['fontWeight'] },
  caption: { fontFamily: fontFamily.body, fontWeight: '400' as TextStyle['fontWeight'], letterSpacing: 0.3 },
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
  xxl: 28,
  xxxl: 36,
  display: 44,
} as const;

export const lineHeight = {
  tight: 1.1,
  normal: 1.3,
  relaxed: 1.5,
} as const;

export type FontTokens = typeof fonts;
export type FontSizeTokens = typeof fontSize;
