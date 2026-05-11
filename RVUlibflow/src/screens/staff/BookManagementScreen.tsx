import React from 'react';
import { Alert, FlatList, Modal, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Snackbar } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { CustomButton } from '../../components/CustomButton';
import { InputField } from '../../components/InputField';
import { ListItem } from '../../components/ListItem';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing, radius } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { useLibraryStore } from '../../store/libraryStore';
import { formatDate } from '../../utils/dateTime';

export function BookManagementScreen() {
  const { colors } = useTheme();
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
  const returnBook = useLibraryStore((state) => state.returnBook);
  const addBook = useLibraryStore((state) => state.addBook);
  const removeBook = useLibraryStore((state) => state.removeBook);
  const hydrate = useLibraryStore((state) => state.hydrate);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await hydrate();
    setRefreshing(false);
  }, [hydrate]);

  return (
    <ScreenContainer>
      <AppHeader title="Book Management" subtitle="Issue, return, and monitor records" />

      <CustomButton label="Add Book" onPress={() => setShowAddBook(true)} mode="primary" style={{ marginBottom: spacing.md }} />

      <AppCard title={`Borrow Records (${books.length})`} subtitle="All active and historical records" glass>
        <FlatList
          data={books}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} colors={[colors.accent]} />}
          renderItem={({ item: book }) => (
            <View style={styles.record}>
              <ListItem
                title={`${book.title} (${book.studentId})`}
                leftMeta={`${formatDate(book.borrowDate)} - Due ${formatDate(book.dueDate)}`}
                rightMeta={book.returnedDate ? `Returned ${formatDate(book.returnedDate)}` : undefined}
                status={book.status}
                statusColor={book.status === 'Overdue' ? colors.danger : book.status === 'Returned' ? colors.success : colors.accent}
              />
              {book.status !== 'Returned' ? (
                <CustomButton label="Return" mode="outline" onPress={async () => {
                  const result = await returnBook(book.id);
                  setToast(result.message);
                }} size="sm" />
              ) : null}
            </View>
          )}
          ListEmptyComponent={<Text style={[fonts.body, { color: colors.mutedText }]}>No borrow records found.</Text>}
        />
      </AppCard>

      <AppCard title={`Inventory (${catalogue.length})`} subtitle="Manage available catalogue" glass>
        <FlatList
          data={catalogue}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} colors={[colors.accent]} />}
          renderItem={({ item }) => (
            <View style={styles.record}>
              <ListItem
                title={item.title}
                leftMeta={`${item.author}  ISBN ${item.isbn}`}
                rightMeta={`Avail ${item.availableCopies}/${item.totalCopies}`}
              />
              <CustomButton label="Remove" mode="outline" onPress={() =>
                Alert.alert('Remove book', `Remove ${item.title}?`, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Remove', style: 'destructive', onPress: async () => {
                    const result = await removeBook(item.id);
                    setToast(result.message);
                  }},
                ])
              } size="sm" />
            </View>
          )}
          ListEmptyComponent={<Text style={[fonts.body, { color: colors.mutedText }]}>No books in catalogue.</Text>}
        />
      </AppCard>

      <View style={{ marginTop: spacing.lg }}>
        <CustomButton label="Logout" mode="outline" onPress={() =>
          Alert.alert('Log out', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Log out', style: 'destructive', onPress: () => logout() },
          ])
        } />
      </View>

      <Snackbar visible={Boolean(toast)} onDismiss={() => setToast('')} duration={2000}
        action={{ label: 'Dismiss', onPress: () => setToast('') }}
        style={{ borderRadius: radius.md }}>
        {toast}
      </Snackbar>

      <Modal visible={showAddBook} transparent animationType="slide" onRequestClose={() => setShowAddBook(false)}>
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[fonts.display, { color: colors.text, fontSize: fontSize.xl, letterSpacing: -0.5 }]}>
              Add New Book
            </Text>
            <InputField label="Title" value={newTitle} onChangeText={setNewTitle} glass />
            <InputField label="Author" value={newAuthor} onChangeText={setNewAuthor} glass />
            <InputField label="ISBN" value={newIsbn} onChangeText={setNewIsbn} glass />
            <InputField label="Total copies" value={newCopies} onChangeText={setNewCopies} keyboardType="number-pad" glass />
            <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
              <CustomButton label="Save Book" onPress={async () => {
                const result = await addBook({
                  title: newTitle, author: newAuthor, isbn: newIsbn,
                  totalCopies: Number(newCopies),
                });
                setToast(result.message);
                if (result.ok) {
                  setShowAddBook(false);
                  setNewTitle(''); setNewAuthor(''); setNewIsbn(''); setNewCopies('1');
                }
              }} mode="primary" />
              <CustomButton label="Close" mode="outline" onPress={() => setShowAddBook(false)} />
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  record: {
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  modalBg: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  modalCard: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
});