import React, { useEffect, useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

import { AppHeader } from '../../components/AppHeader';
import { AnimatedCard } from '../../components/AnimatedCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SkeletonDashboard } from '../../components/Skeleton';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing, radius } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { useLibraryStore } from '../../store/libraryStore';

type MetricCard = {
  key: string;
  title: string;
  value: string | number;
  danger?: boolean;
};

function MetricTile({ item, index, colors }: { item: MetricCard; index: number; colors: any }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(30);

  useEffect(() => {
    opacity.value = withDelay(
      index * 100 + 200,
      withTiming(1, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );
    translateY.value = withDelay(
      index * 100 + 200,
      withTiming(0, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.metricWrap, style]}>
      <AnimatedCard glass style={styles.metricCard}>
        <View style={styles.metricHeader}>
          <Text style={[fonts.caption, styles.metricLabel, { color: colors.mutedText }]}>
            {item.title}
          </Text>
          {item.danger && (
            <View style={[styles.dangerDot, { backgroundColor: colors.danger }]} />
          )}
        </View>
        <Text style={[fonts.display, styles.metricValue, { color: item.danger ? colors.danger : colors.accent }]}>
          {item.value}
        </Text>
      </AnimatedCard>
    </Animated.View>
  );
}

export function StudentDashboardScreen() {
  const { colors } = useTheme();
  const userName = useAuthStore(state => state.userName);
  const students = useLibraryStore(state => state.students) || [];
  const logs = useLibraryStore(state => state.logs) || [];
  const books = useLibraryStore(state => state.books) || [];
  const loading = useLibraryStore(state => state.loading);
  const hydrate = useLibraryStore(state => state.hydrate);
  const [refreshing, setRefreshing] = React.useState(false);
  const heroOpacity = useSharedValue(0);
  const heroTranslateY = useSharedValue(20);

  const fallbackId = students && students.length > 0 ? students[0]?.id : undefined;
  const studentId = students?.find(student => student.name === userName)?.id ?? fallbackId;

  const totalVisits = logs.filter(log => log.studentId === studentId).length;
  const borrowedBooks = books.filter(book => book.studentId === studentId).length;
  const activeLoans = books.filter(book =>
    book.studentId === studentId && (book.status === 'Active' || book.status === 'Overdue'),
  ).length;
  const hasOverdue = books.some(book => book.studentId === studentId && book.status === 'Overdue');
  const totalFine = books
    .filter(book => book.studentId === studentId)
    .reduce((sum, book) => sum + (book.fineAmount ?? 0), 0);

  const metrics: MetricCard[] = React.useMemo(() => [
    { key: 'visits', title: 'Total Visits', value: totalVisits },
    { key: 'borrowed', title: 'Books Borrowed', value: borrowedBooks },
    { key: 'loans', title: 'Active Loans', value: activeLoans, danger: hasOverdue },
    { key: 'fine', title: 'Total Fine', value: `\u20B9${totalFine}` },
  ], [activeLoans, borrowedBooks, hasOverdue, totalFine, totalVisits]);

  useEffect(() => {
    heroOpacity.value = withTiming(1, { duration: 600, easing: Easing.bezier(0.16, 1, 0.3, 1) });
    heroTranslateY.value = withTiming(0, { duration: 600, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  }, []);

  const heroStyle = useAnimatedStyle(() => ({
    opacity: heroOpacity.value,
    transform: [{ translateY: heroTranslateY.value }],
  }));

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await hydrate();
    setRefreshing(false);
  }, [hydrate]);

  if (loading && !refreshing) {
    return (
      <ScreenContainer>
        <AppHeader title={`Welcome, ${userName}`} subtitle="Your library activity at a glance" />
        <SkeletonDashboard />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={metrics}
        keyExtractor={item => item.key}
        numColumns={2}
        columnWrapperStyle={styles.metricRow}
        renderItem={({ item, index }) => (
          <MetricTile item={item} index={index} colors={colors} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
        ListHeaderComponent={
          <Animated.View style={heroStyle}>
            <View style={[styles.hero, { backgroundColor: colors.glass, borderColor: colors.border }]}>
              <Text style={[fonts.caption, styles.heroLabel, { color: colors.mutedText }]}>
                WELCOME BACK
              </Text>
              <Text style={[fonts.display, styles.heroTitle, { color: colors.text }]}>
                {userName}
              </Text>
              <View style={styles.heroMetrics}>
                <View style={styles.heroMetric}>
                  <Text style={[fonts.display, styles.heroNumber, { color: colors.accent }]}>
                    {totalVisits}
                  </Text>
                  <Text style={[fonts.caption, styles.heroLabel, { color: colors.mutedText }]}>
                    Visits
                  </Text>
                </View>
                <View style={[styles.heroDivider, { backgroundColor: colors.border }]} />
                <View style={styles.heroMetric}>
                  <Text style={[fonts.display, styles.heroNumber, { color: colors.accent }]}>
                    {borrowedBooks}
                  </Text>
                  <Text style={[fonts.caption, styles.heroLabel, { color: colors.mutedText }]}>
                    Books
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>
        }
        ListFooterComponent={<View style={{ height: spacing.xl }} />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  hero: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  heroLabel: {
    fontSize: fontSize.xs,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  heroTitle: {
    fontSize: fontSize.xxxl,
    letterSpacing: -0.8,
    fontWeight: '700',
  },
  heroMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
    marginTop: spacing.sm,
  },
  heroMetric: {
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
    height: 36,
  },
  metricRow: {
    gap: spacing.md,
  },
  metricWrap: {
    flex: 1,
  },
  metricCard: {
    padding: spacing.lg,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  metricLabel: {
    fontSize: fontSize.xs,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  dangerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metricValue: {
    fontSize: fontSize.xxxl,
    letterSpacing: -1,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
});
