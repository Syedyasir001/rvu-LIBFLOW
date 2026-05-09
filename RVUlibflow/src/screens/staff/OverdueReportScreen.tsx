import React from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { ErrorBanner } from '../../components/ErrorBanner';
import { ScreenContainer } from '../../components/ScreenContainer';
import { spacing } from '../../constants/theme';
import { useLibraryStore } from '../../store/libraryStore';
import { appColors } from '../../theme';
import { formatDate, todayDate } from '../../utils/dateTime';

function getOverdueDays(dueDate: string) {
  const diff = new Date(todayDate()).getTime() - new Date(dueDate).getTime();
  return diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0;
}

export function OverdueReportScreen() {
  const [refreshing, setRefreshing] = React.useState(false);
  const books = useLibraryStore((state) => state.books);
  const retryNetwork = useLibraryStore((state) => state.retryNetwork);
  const networkError = useLibraryStore((state) => state.networkError);
  const overdue = React.useMemo(
    () =>
      books
        .filter((book) => book.status === 'Overdue')
        .sort((a, b) => getOverdueDays(b.dueDate) - getOverdueDays(a.dueDate)),
    [books],
  );

  return (
    <ScreenContainer>
      <AppHeader title="Overdue Report" subtitle="Most overdue items first" />
      {networkError ? <ErrorBanner message={networkError} onRetry={retryNetwork} /> : null}
      <FlatList
        data={overdue}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await retryNetwork();
              setRefreshing(false);
            }}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="checkmark-circle-outline" size={52} color={appColors.success} />
            <Text>No overdue books</Text>
          </View>
        }
        renderItem={({ item }) => (
          <AppCard title={item.title} subtitle={`${item.studentName} (${item.studentId})`}>
            <Text>Due: {formatDate(item.dueDate)}</Text>
            <Text>Days overdue: {getOverdueDays(item.dueDate)}</Text>
            <Text style={styles.fine}>Fine: ₹{item.fineAmount ?? 0}</Text>
          </AppCard>
        )}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  fine: {
    color: appColors.danger,
    fontWeight: '700',
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 80,
  },
});
