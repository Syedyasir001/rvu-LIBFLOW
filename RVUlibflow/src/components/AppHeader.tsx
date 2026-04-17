import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { spacing } from '../constants/theme';
import { appColors } from '../theme';

type AppHeaderProps = {
  title: string;
  subtitle?: string;
  glass?: boolean;
};

function AppHeaderBase({ title, subtitle, glass = false }: AppHeaderProps) {
  return (
    <View style={[styles.wrap, glass && styles.glassHeader]}>
      <Text variant="headlineSmall" style={styles.title}>
        {title}
      </Text>
      {subtitle ? (
        <Text variant="bodySmall" style={styles.subtitle}>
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
    padding: spacing.lg,
  },
  title: {
    color: appColors.text,
    fontWeight: '700',
  },
  subtitle: {
    color: appColors.mutedText,
  },
  glassHeader: {
    backgroundColor: appColors.glass,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: appColors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
});

export const AppHeader = React.memo(AppHeaderBase);
