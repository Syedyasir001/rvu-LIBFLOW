import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';

import { darkPalette, palette, type ThemeColors } from '../constants/theme';

const THEME_STORAGE_KEY = '@rvulibflow_theme_preference';

type ThemeMode = 'system' | 'light' | 'dark';

type ThemeContextValue = {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
};

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'system',
  isDark: false,
  colors: palette,
  setMode: () => {},
  toggle: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((stored) => {
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        setModeState(stored);
      }
    });
  }, []);

  const setMode = useCallback((newMode: ThemeMode) => {
    setModeState(newMode);
    AsyncStorage.setItem(THEME_STORAGE_KEY, newMode);
  }, []);

  const toggle = useCallback(() => {
    setModeState((prev) => {
      const next = prev === 'system'
        ? (systemScheme === 'dark' ? 'light' : 'dark')
        : (prev === 'dark' ? 'light' : 'dark');
      AsyncStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, [systemScheme]);

  const isDark = useMemo(() => {
    if (mode === 'system') return systemScheme === 'dark';
    return mode === 'dark';
  }, [mode, systemScheme]);

  const colors: ThemeColors = useMemo(() => (isDark ? darkPalette : palette) as ThemeColors, [isDark]);

  const value = useMemo(() => ({ mode, isDark, colors, setMode, toggle }), [mode, isDark, colors, setMode, toggle]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function usePaperTheme(isDark: boolean) {
  return useMemo(() => {
    const base = isDark ? MD3DarkTheme : MD3LightTheme;
    const colors = isDark ? darkPalette : palette;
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
  }, [isDark]);
}
