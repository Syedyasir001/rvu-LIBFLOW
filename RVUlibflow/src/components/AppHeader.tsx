import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { fonts, fontSize } from '../constants/typography';
import { radius, spacing, borderWidth } from '../constants/theme';

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  glass?: boolean;
};

function AppHeaderBase({ title, subtitle, glass = false }: AppHeaderProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.wrap,
        glass && {
          backgroundColor: colors.glass,
          borderRadius: radius.lg,
          borderWidth: borderWidth.thin,
          borderColor: colors.border,
          padding: spacing.lg,
        },
      ]}
    >
      <Text style={[fonts.display, styles.title, { color: colors.text }]}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={[fonts.body, styles.subtitle, { color: colors.mutedText }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.xxl,
    letterSpacing: -0.5,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: fontSize.md,
    letterSpacing: 0.2,
  },
});

export const AppHeader = React.memo(AppHeaderBase);
