import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ProgressBar, Snackbar, Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { ScreenContainer } from '../../components/ScreenContainer';
import { radius, spacing } from '../../constants/theme';
import { useLibraryStore } from '../../store/libraryStore';
import { appColors } from '../../theme';
import { todayDate } from '../../utils/dateTime';

export function StaffDashboardScreen() {
  const logs = useLibraryStore(state => state.logs);
  const maxCapacity = useLibraryStore(state => state.maxCapacity);
  const studentsToday = new Set(
    logs.filter(log => log.entryTime === todayDate()).map(log => log.studentId),
  ).size;
  const activeInside = logs.filter(log => !log.exitTime).length;
  const ratio = activeInside / maxCapacity;
  const barColor =
    ratio >= 1
      ? appColors.danger
      : ratio >= 0.9
        ? '#D97706'
        : appColors.success;
  const [warn, setWarn] = React.useState(false);

  React.useEffect(() => {
    setWarn(ratio >= 1);
  }, [ratio]);

  return (
    <ScreenContainer>
      <AppHeader
        title="Staff Dashboard"
        subtitle="Realtime library floor snapshot"
        glass={true}
      />
      <View style={styles.hero}>
        <Text variant="titleMedium" style={styles.heroTitle}>
          Live Ops Overview
        </Text>
        <Text variant="bodyMedium" style={styles.heroSubtitle}>
          Keep attendance and circulation operations smooth.
        </Text>
      </View>
      <View style={styles.grid}>
        <AppCard title="Total Students Today" glass={true}>
          <Text variant="displaySmall" style={styles.metricValue}>
            {studentsToday}
          </Text>
        </AppCard>
        <AppCard title="Active Inside Count" glass={true}>
          <Text variant="displaySmall" style={styles.metricValue}>
            {activeInside}/{maxCapacity}
          </Text>
          <ProgressBar
            progress={Math.min(ratio, 1)}
            color={barColor}
            style={styles.progress}
          />
        </AppCard>
      </View>
      <Snackbar visible={warn} onDismiss={() => setWarn(false)} duration={2500}>
        Library at full capacity
      </Snackbar>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: appColors.glass,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: appColors.border,
  },
  heroTitle: {
    color: appColors.text,
    fontWeight: '700',
  },
  heroSubtitle: {
    color: appColors.mutedText,
    marginTop: spacing.xs,
  },
  grid: {
    gap: spacing.md,
  },
  metricValue: {
    color: appColors.accent,
    fontWeight: '700',
  },
  progress: {
    marginTop: spacing.xs,
    height: 8,
    borderRadius: 8,
  },
});
