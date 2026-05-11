import React from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { Snackbar, Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { CustomButton } from '../../components/CustomButton';
import { ListItem } from '../../components/ListItem';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing, borderWidth } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { useLibraryStore } from '../../store/libraryStore';
import { formatDate } from '../../utils/dateTime';

export function BorrowedBooksScreen() {
  const { colors } = useTheme();
  const [toast, setToast] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);
  const userName = useAuthStore((state) => state.userName);
  const students = useLibraryStore((state) => state.students);
  const books = useLibraryStore((state) => state.books);
  const hydrate = useLibraryStore((state) => state.hydrate);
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
    await hydrate();
    setRefreshing(false);
  };

  return (
    <ScreenContainer>
      <AppHeader title="Borrowed Books" subtitle="Active and completed borrowing records" />
      {overdueCount > 0 ? (
        <View style={[styles.banner, { backgroundColor: `${colors.danger}18`, borderColor: `${colors.danger}40`, borderWidth: borderWidth.thin }]}>
          <Text style={[fonts.bodyMedium, { color: colors.danger }]}>You have {overdueCount} overdue book(s)</Text>
        </View>
      ) : null}
      {dueSoonCount > 0 ? (
        <View style={[styles.banner, { backgroundColor: `${colors.warning}18`, borderColor: `${colors.warning}40`, borderWidth: borderWidth.thin }]}>
          <Text style={[fonts.bodyMedium, { color: colors.warning }]}>You have {dueSoonCount} book(s) due soon</Text>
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
                <Text style={[fonts.bodyBold, { color: colors.danger, fontSize: fontSize.sm }]}>Fine: ₹{book.fineAmount ?? 0}</Text>
              ) : null}
              {book.status === 'Active' ? (
                <CustomButton
                  label="Renew"
                  mode="outline"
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
      <Snackbar visible={Boolean(toast)} onDismiss={() => setToast('')} duration={2200} style={{ borderRadius: 12 }}>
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
  itemRow: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
});
