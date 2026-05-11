import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { fonts, fontSize } from '../constants/typography';
import { radius, spacing, borderWidth } from '../constants/theme';
import { scale } from '../utils/responsive';

type AppCardProps = {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  glass?: boolean;
  accentColor?: string;
  compact?: boolean;
};

function AppCardBase({
  title,
  subtitle,
  children,
  glass = false,
  accentColor,
  compact = false,
}: AppCardProps) {
  const { colors } = useTheme();
  const pad = compact ? spacing.md : spacing.lg;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: glass ? colors.glass : colors.surface,
          borderColor: colors.border,
          borderWidth: borderWidth.thin,
          padding: pad,
        },
        accentColor ? { borderLeftWidth: 3, borderLeftColor: accentColor } : null,
      ]}
      accessible={true}
      accessibilityRole="summary"
      accessibilityLabel={`Card: ${title}${subtitle ? `, ${subtitle}` : ''}`}
    >
      <View style={styles.textBlock}>
        <View style={styles.titleRow}>
          {accentColor && <View style={[styles.accentIndicator, { backgroundColor: accentColor }]} />}
          <Text style={[fonts.bodyBold, compact ? styles.titleCompact : styles.title, { color: colors.text }]}>
            {title}
          </Text>
        </View>
        {subtitle ? (
          <Text style={[fonts.caption, styles.subtitle, { color: colors.mutedText }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {children ? <View style={compact ? styles.childrenCompact : styles.children}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  textBlock: {
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  accentIndicator: {
    width: 3,
    height: 16,
    borderRadius: 1.5,
  },
  title: {
    fontSize: fontSize.lg,
    letterSpacing: -0.2,
  },
  titleCompact: {
    fontSize: fontSize.md,
  },
  subtitle: {
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  children: {
    marginTop: spacing.sm,
  },
  childrenCompact: {
    marginTop: spacing.xs,
  },
});

export const AppCard = React.memo(AppCardBase);
