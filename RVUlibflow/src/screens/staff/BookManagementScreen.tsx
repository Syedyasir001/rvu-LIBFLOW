import React from 'react';
import { Alert, FlatList, Modal, RefreshControl, StyleSheet, View } from 'react-native';
import { Snackbar } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { CustomButton } from '../../components/CustomButton';
import { ErrorBanner } from '../../components/ErrorBanner';
import { InputField } from '../../components/InputField';
import { ListItem } from '../../components/ListItem';
import { ScreenContainer } from '../../components/ScreenContainer';
import { spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { useLibraryStore } from '../../store/libraryStore';
import { formatDate, todayDate } from '../../utils/dateTime';

export function BookManagementScreen() {
  const [studentId, setStudentId] = React.useState('');
  const [bookTitle, setBookTitle] = React.useState('');
  const [dueDate, setDueDate] = React.useState(todayDate());
  const [toast, setToast] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);
  const [showAddBook, setShowAddBook] = React.useState(false);
  const [newTitle, setNewTitle] = React.useState('');
  const [newAuthor, setNewAuthor] = React.useState('');
  const [newIsbn, setNewIsbn] = React.useState('');
  const [newCopies, setNewCopies] = React.useState('1');

  const logout = useAuthStore((state) => state.logout);
  const books = useLibraryStore((state) => state.books);
  const catalogue = useLibraryStore((state) => state.catalogue);
  const issueBook = useLibraryStore((state) => state.issueBook);
  const returnBook = useLibraryStore((state) => state.returnBook);
  const addBook = useLibraryStore((state) => state.addBook);
  const removeBook = useLibraryStore((state) => state.removeBook);
  const retryNetwork = useLibraryStore((state) => state.retryNetwork);
  const networkError = useLibraryStore((state) => state.networkError);

  const onIssue = React.useCallback(() => {
    const result = issueBook(studentId, bookTitle, dueDate);
    setToast(result.message);
    if (result.ok) {
      setStudentId('');
      setBookTitle('');
    }
  }, [bookTitle, dueDate, issueBook, studentId]);

  const onRefresh = async () => {
    setRefreshing(true);
    await retryNetwork();
    setRefreshing(false);
  };

  return (
    <ScreenContainer>
      <AppHeader title="Book Management" subtitle="Issue, return, and monitor records" />
      {networkError ? <ErrorBanner message={networkError} onRetry={onRefresh} /> : null}
      <CustomButton label="Add Book" onPress={() => setShowAddBook(true)} />
      <AppCard title="Issue Book">
        <InputField label="Student ID" value={studentId} onChangeText={setStudentId} placeholder="RVU001" />
        <InputField label="Book Title" value={bookTitle} onChangeText={setBookTitle} placeholder="Book name" />
        <InputField label="Due Date (YYYY-MM-DD)" value={dueDate} onChangeText={setDueDate} />
        <CustomButton label="Issue Book" onPress={onIssue} />
      </AppCard>

      <AppCard title={`Borrow Records (${books.length})`} subtitle="All active and historical records">
        <FlatList
          data={books}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item: book }) => (
            <View key={book.id} style={styles.record}>
              <ListItem
                title={`${book.title} (${book.studentId})`}
                leftMeta={`${formatDate(book.borrowDate)} - Due ${formatDate(book.dueDate)}`}
                rightMeta={book.returnedDate ? `Returned ${formatDate(book.returnedDate)}` : undefined}
                status={book.status}
              />
              {book.status !== 'Returned' ? (
                <CustomButton
                  label="Return"
                  mode="outlined"
                  onPress={() => {
                    const result = returnBook(book.id);
                    setToast(result.message);
                  }}
                />
              ) : null}
            </View>
          )}
        />
      </AppCard>
      <AppCard title={`Inventory (${catalogue.length})`} subtitle="Manage available catalogue">
        <FlatList
          data={catalogue}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.record}>
              <ListItem
                title={item.title}
                leftMeta={`${item.author} • ISBN ${item.isbn}`}
                rightMeta={`Avail ${item.availableCopies}/${item.totalCopies}`}
              />
              <CustomButton
                label="Remove"
                mode="outlined"
                onPress={() =>
                  Alert.alert('Remove book', `Remove ${item.title}?`, [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Remove',
                      style: 'destructive',
                      onPress: () => {
                        const result = removeBook(item.id);
                        setToast(result.message);
                      },
                    },
                  ])
                }
              />
            </View>
          )}
        />
      </AppCard>
      <CustomButton
        label="Logout"
        mode="outlined"
        onPress={() =>
          Alert.alert('Log out', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Log out', style: 'destructive', onPress: () => logout() },
          ])
        }
      />
      <Snackbar visible={Boolean(toast)} onDismiss={() => setToast('')} duration={2000}>
        {toast}
      </Snackbar>
      <Modal visible={showAddBook} transparent animationType="slide" onRequestClose={() => setShowAddBook(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <InputField label="Title" value={newTitle} onChangeText={setNewTitle} />
            <InputField label="Author" value={newAuthor} onChangeText={setNewAuthor} />
            <InputField label="ISBN" value={newIsbn} onChangeText={setNewIsbn} />
            <InputField label="Total copies" value={newCopies} onChangeText={setNewCopies} keyboardType="number-pad" />
            <CustomButton
              label="Save Book"
              onPress={() => {
                const result = addBook({
                  title: newTitle,
                  author: newAuthor,
                  isbn: newIsbn,
                  totalCopies: Number(newCopies),
                });
                setToast(result.message);
                if (result.ok) {
                  setShowAddBook(false);
                  setNewTitle('');
                  setNewAuthor('');
                  setNewIsbn('');
                  setNewCopies('1');
                }
              }}
            />
            <CustomButton label="Close" mode="outlined" onPress={() => setShowAddBook(false)} />
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  record: {
    gap: spacing.sm,
  },
  modalBg: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  modalCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.lg,
    gap: spacing.sm,
  },
});
