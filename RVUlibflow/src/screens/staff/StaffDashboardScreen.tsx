import React, { useEffect, useCallback, useMemo } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
  withSpring,
} from 'react-native-reanimated';
import { ProgressBar, Snackbar } from 'react-native-paper';

import { AppHeader } from '../../components/AppHeader';
import { AnimatedCard } from '../../components/AnimatedCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonDashboard } from '../../components/Skeleton';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing, radius } from '../../constants/theme';
import { useLibraryStore } from '../../store/libraryStore';
import { scale } from '../../utils/responsive';
import { todayDate } from '../../utils/dateTime';

function AnimatedMetric({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(24);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );
    translateY.value = withDelay(
      delay,
      withTiming(0, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}

function OccupancyRing({
  current,
  max,
  color,
  borderColor,
  mutedTextColor,
  size = 120,
}: {
  current: number;
  max: number;
  color: string;
  borderColor: string;
  mutedTextColor: string;
  size?: number;
}) {
  const progress = useSharedValue(0);
  const ratio = Math.min(current / max, 1);

  useEffect(() => {
    progress.value = withSpring(ratio, { damping: 12, stiffness: 80 });
  }, [ratio]);

  return (
    <View style={[styles.ringContainer, { width: size, height: size }]}>
      <View style={[styles.ringBg, { width: size, height: size, borderRadius: size / 2, borderColor }]} />
      <View style={styles.ringCenter}>
        <Text style={[fonts.display, styles.ringNumber, { color }]}>{current}</Text>
        <Text style={[fonts.caption, styles.ringLabel, { color: mutedTextColor }]}>Inside</Text>
      </View>
    </View>
  );
}

export function StaffDashboardScreen() {
  const { colors, isDark } = useTheme();
  const logs = useLibraryStore(state => state.logs);
  const maxCapacity = useLibraryStore(state => state.maxCapacity);
  const loading = useLibraryStore(state => state.loading);
  const hydrate = useLibraryStore(state => state.hydrate);
  const [refreshing, setRefreshing] = React.useState(false);
  const [warn, setWarn] = React.useState(false);

  const studentsToday = useMemo(() => {
    if (!logs) return 0;
    return new Set(
      logs.filter(log => log.entryTime === todayDate()).map(log => log.studentId),
    ).size;
  }, [logs]);

  const activeInside = useMemo(() => {
    if (!logs) return 0;
    return logs.filter(log => !log.exitTime).length;
  }, [logs]);

  const ratio = activeInside / (maxCapacity || 1);
  const barColor = ratio >= 1 ? colors.danger : ratio >= 0.9 ? colors.warning : colors.success;

  useEffect(() => {
    setWarn(ratio >= 1);
  }, [ratio]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await hydrate();
    setRefreshing(false);
  }, [hydrate]);

  if (loading && !refreshing) {
    return (
      <ScreenContainer>
        <AppHeader title="Staff Dashboard" subtitle="Library floor snapshot" />
        <SkeletonDashboard />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <AnimatedMetric delay={0}>
          <AppHeader title="Staff Dashboard" subtitle="Realtime library floor snapshot" glass />
        </AnimatedMetric>

        <AnimatedMetric delay={100}>
          <View style={[styles.hero, { backgroundColor: colors.glass, borderColor: colors.border }]}>
            <Text style={[fonts.caption, styles.heroLabel, { color: colors.mutedText }]}>
              TODAY'S OVERVIEW
            </Text>
            <OccupancyRing current={activeInside} max={maxCapacity} color={barColor} borderColor={colors.border} mutedTextColor={colors.mutedText} />
            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <Text style={[fonts.display, styles.heroNumber, { color: colors.accent }]}>
                  {studentsToday}
                </Text>
                <Text style={[fonts.caption, styles.heroLabel, { color: colors.mutedText }]}>
                  Students Today
                </Text>
              </View>
              <View style={[styles.heroDivider, { backgroundColor: colors.border }]} />
              <View style={styles.heroStat}>
                <Text style={[fonts.display, styles.heroNumber, { color: barColor }]}>
                  {activeInside}
                </Text>
                <Text style={[fonts.caption, styles.heroLabel, { color: colors.mutedText }]}>
                  Inside
                </Text>
              </View>
            </View>
          </View>
        </AnimatedMetric>

        <AnimatedMetric delay={200}>
          <AnimatedCard glass>
            <View style={styles.occupancySection}>
              <Text style={[fonts.bodyBold, styles.occupancyTitle, { color: colors.text }]}>
                Library Occupancy
              </Text>
              <Text style={[fonts.caption, styles.occupancySub, { color: colors.mutedText }]}>
                {activeInside} of {maxCapacity} seats filled ({Math.round(ratio * 100)}%)
              </Text>
              <ProgressBar
                progress={Math.min(ratio, 1)}
                color={barColor}
                style={[styles.progress, { backgroundColor: colors.border }]}
              />
            </View>
          </AnimatedCard>
        </AnimatedMetric>

        <AnimatedMetric delay={300}>
          <View style={styles.infoCards}>
            <AnimatedCard glass style={styles.infoCard}>
              <Text style={[fonts.caption, styles.infoLabel, { color: colors.mutedText }]}>
                TOTAL VISITS TODAY
              </Text>
              <Text style={[fonts.display, styles.infoValue, { color: colors.accent }]}>
                {studentsToday}
              </Text>
            </AnimatedCard>
            <AnimatedCard glass style={styles.infoCard}>
              <Text style={[fonts.caption, styles.infoLabel, { color: colors.mutedText }]}>
                INSIDE NOW
              </Text>
              <Text style={[fonts.display, styles.infoValue, { color: barColor }]}>
                {activeInside}
              </Text>
            </AnimatedCard>
          </View>
        </AnimatedMetric>
      </View>

      <Snackbar
        visible={warn}
        onDismiss={() => setWarn(false)}
        duration={2500}
        style={[styles.snackbar, { backgroundColor: colors.danger }]}
      >
        Library at full capacity
      </Snackbar>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.md,
  },
  hero: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.lg,
  },
  heroLabel: {
    fontSize: fontSize.xs,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
  },
  heroStat: {
    alignItems: 'center',
    gap: 2,
  },
  heroNumber: {
    fontSize: fontSize.xxl,
    letterSpacing: -0.5,
    fontWeight: '700',
  },
  heroDivider: {
    width: 1,
    height: 32,
  },
  ringContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringBg: {
    borderWidth: 6,
    position: 'absolute',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringNumber: {
    fontSize: fontSize.xxxl,
    letterSpacing: -1,
    fontWeight: '700',
  },
  ringLabel: {
    fontSize: fontSize.xs,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  occupancySection: {
    gap: spacing.sm,
  },
  occupancyTitle: {
    fontSize: fontSize.lg,
  },
  occupancySub: {
    fontSize: fontSize.xs,
    letterSpacing: 0.3,
  },
  progress: {
    height: scale(6),
    borderRadius: scale(3),
    marginTop: spacing.xs,
  },
  infoCards: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  infoCard: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  infoLabel: {
    fontSize: fontSize.xs,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: fontSize.xxxl,
    letterSpacing: -1,
    fontWeight: '700',
  },
  snackbar: {
    borderRadius: radius.md,
  },
});
