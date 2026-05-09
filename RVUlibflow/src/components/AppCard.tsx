import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { radius, spacing } from '../constants/theme';
import { appColors } from '../theme';

type AppCardProps = {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  glass?: boolean;
};

function AppCardBase({
  title,
  subtitle,
  children,
  glass = false,
}: AppCardProps) {
  return (
    <View
      style={[styles.card, glass && styles.glassCard]}
      accessible={true}
      accessibilityRole="summary"
      accessibilityLabel={`Card: ${title}${subtitle ? `, ${subtitle}` : ''}`}
    >
      <Text variant="titleMedium" style={styles.title}>
        {title}
      </Text>
      {subtitle ? (
        <Text variant="bodySmall" style={styles.subtitle}>
          {subtitle}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: appColors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: appColors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  glassCard: {
    backgroundColor: appColors.glass,
    borderColor: appColors.border,
  },
  title: {
    color: appColors.text,
    fontWeight: '700',
  },
  subtitle: {
    color: appColors.mutedText,
  },
});

export const AppCard = React.memo(AppCardBase);
