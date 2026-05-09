import React from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { ScreenContainer } from '../../components/ScreenContainer';
import { radius, spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { useLibraryStore } from '../../store/libraryStore';
import { appColors } from '../../theme';

type MetricCard = {
  key: string;
  title: string;
  value: string | number;
  danger?: boolean;
};

export function StudentDashboardScreen() {
  const userName = useAuthStore(state => state.userName);
  const students = useLibraryStore(state => state.students) || [];
  const logs = useLibraryStore(state => state.logs) || [];
  const books = useLibraryStore(state => state.books) || [];
  const fallbackId = students && students.length > 0 ? students[0]?.id : undefined;
  const studentId =
    students?.find(student => student.name === userName)?.id ?? fallbackId;

  const totalVisits = logs.filter(log => log.studentId === studentId).length;
  const borrowedBooks = books.filter(
    book => book.studentId === studentId,
  ).length;
  const activeLoans = books.filter(
    book =>
      book.studentId === studentId &&
      (book.status === 'Active' || book.status === 'Overdue'),
  ).length;
  const hasOverdue = books.some(
    book => book.studentId === studentId && book.status === 'Overdue',
  );
  const totalFine = books
    .filter(book => book.studentId === studentId)
    .reduce((sum, book) => sum + (book.fineAmount ?? 0), 0);
  const metrics = React.useMemo<MetricCard[]>(
    () => [
      { key: 'visits', title: 'Total Visits', value: totalVisits },
      { key: 'borrowed', title: 'Books Borrowed', value: borrowedBooks },
      {
        key: 'loans',
        title: 'Active Loans',
        value: activeLoans,
        danger: hasOverdue,
      },
      { key: 'fine', title: 'Total Fine', value: `₹${totalFine}` },
    ],
    [activeLoans, borrowedBooks, hasOverdue, totalFine, totalVisits],
  );

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <AppHeader
          title={`Welcome, ${userName}`}
          subtitle="Your library activity at a glance"
          glass={true}
        />
        <View style={styles.hero}>
          <Text variant="titleMedium" style={styles.heroTitle}>
            Stay on track with your library activity
          </Text>
          <Text variant="bodyMedium" style={styles.heroSubtitle}>
            View attendance and borrowing status in real time.
          </Text>
        </View>
        <FlatList
          data={metrics}
          keyExtractor={item => item.key}
          renderItem={({ item }) => (
            <AppCard title={item.title} glass={true}>
              <Text variant="displaySmall" style={styles.metricValue}>
                {item.value}
              </Text>
              {item.danger ? (
                <Text style={styles.dangerNote}>Overdue loan exists</Text>
              ) : null}
            </AppCard>
          )}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.md,
    backgroundColor: '#F8F9FA', // Very light gray for depth
  },
  hero: {
    backgroundColor: appColors.glass,
    borderRadius: radius.lg,
    padding: spacing.lg,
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
    paddingBottom: spacing.xl,
  },
  metricValue: {
    color: appColors.accent,
    fontWeight: '700',
  },
  dangerNote: {
    color: appColors.danger,
    fontWeight: '600',
  },
});
