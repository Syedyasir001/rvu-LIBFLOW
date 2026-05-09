import React from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { Snackbar, Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { CustomButton } from '../../components/CustomButton';
import { ErrorBanner } from '../../components/ErrorBanner';
import { ListItem } from '../../components/ListItem';
import { ScreenContainer } from '../../components/ScreenContainer';
import { spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { useLibraryStore } from '../../store/libraryStore';
import { appColors } from '../../theme';
import { formatDate } from '../../utils/dateTime';

export function BorrowedBooksScreen() {
  const [toast, setToast] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);
  const userName = useAuthStore((state) => state.userName);
  const students = useLibraryStore((state) => state.students);
  const books = useLibraryStore((state) => state.books);
  const networkError = useLibraryStore((state) => state.networkError);
  const retryNetwork = useLibraryStore((state) => state.retryNetwork);
  const renewBook = useLibraryStore((state) => state.renewBook);
  const fallbackId = students[0]?.id;
  const studentId = students.find((student) => student.name === userName)?.id ?? fallbackId;
  const myBooks = books.filter((book) => book.studentId === studentId);
  const dueSoonCount = myBooks.filter((book) => {
    if (book.status !== 'Active') {
      return false;
    }
    const days = Math.ceil(
      (new Date(book.dueDate).getTime() - new Date().setHours(0, 0, 0, 0)) /
        (1000 * 60 * 60 * 24),
    );
    return days >= 0 && days <= 3;
  }).length;
  const overdueCount = myBooks.filter((book) => book.status === 'Overdue').length;

  const onRefresh = async () => {
    setRefreshing(true);
    await retryNetwork();
    setRefreshing(false);
  };

  return (
    <ScreenContainer>
      <AppHeader title="Borrowed Books" subtitle="Active and completed borrowing records" />
      {networkError ? <ErrorBanner message={networkError} onRetry={onRefresh} /> : null}
      {overdueCount > 0 ? (
        <View style={[styles.banner, styles.dangerBanner]}>
          <Text style={styles.bannerText}>You have {overdueCount} overdue book(s)</Text>
        </View>
      ) : null}
      {dueSoonCount > 0 ? (
        <View style={[styles.banner, styles.warningBanner]}>
          <Text style={styles.bannerText}>You have {dueSoonCount} book(s) due soon</Text>
        </View>
      ) : null}
      <AppCard title={`Books (${myBooks.length})`}>
        <FlatList
          data={myBooks}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item: book }) => (
            <View style={styles.itemRow}>
              <ListItem
                title={book.title}
                leftMeta={`${formatDate(book.borrowDate)} to ${formatDate(book.dueDate)}`}
                rightMeta={book.returnedDate ? `Returned: ${formatDate(book.returnedDate)}` : undefined}
                status={book.status}
              />
              {book.status === 'Overdue' ? (
                <Text style={styles.fineText}>Fine: ₹{book.fineAmount ?? 0}</Text>
              ) : null}
              {book.status === 'Active' ? (
                <CustomButton
                  label="Renew"
                  mode="outlined"
                  onPress={() => {
                    const _result = renewBook(book.id);
                    _result.then((res) => setToast(res.message));
                  }}
                />
              ) : null}
            </View>
          )}
          ListEmptyComponent={<Text variant="bodyMedium">No borrowed books found.</Text>}
        />
      </AppCard>
      <Snackbar visible={Boolean(toast)} onDismiss={() => setToast('')} duration={2200}>
        {toast}
      </Snackbar>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 12,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  warningBanner: {
    backgroundColor: '#FEF3C7',
  },
  dangerBanner: {
    backgroundColor: '#FEE2E2',
  },
  bannerText: {
    fontWeight: '700',
  },
  fineText: {
    color: appColors.danger,
    fontWeight: '700',
  },
  itemRow: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
});
