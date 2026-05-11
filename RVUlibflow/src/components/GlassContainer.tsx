import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { radius } from '../constants/theme';

type GlassContainerProps = {
  children: React.ReactNode;
  intensity?: number;
  border?: boolean;
  style?: ViewStyle;
  blurAmount?: number;
};

export function GlassContainer({
  children,
  intensity = 0.15,
  border = true,
  style,
}: GlassContainerProps) {
  const { isDark } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark
            ? `rgba(42,36,32,${0.6 + intensity})`
            : `rgba(255,255,255,${0.3 + intensity})`,
          borderWidth: 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
});
