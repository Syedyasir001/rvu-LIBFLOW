import React from 'react';
import { FlatList, Modal, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { Chip, Searchbar, Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { ErrorBanner } from '../../components/ErrorBanner';
import { ScreenContainer } from '../../components/ScreenContainer';
import { spacing } from '../../constants/theme';
import { useLibraryStore } from '../../store/libraryStore';
import { appColors } from '../../theme';
import { formatDate } from '../../utils/dateTime';
import type { StudentProfile } from '../../types/models';

export function StudentLookupScreen() {
  const [refreshing, setRefreshing] = React.useState(false);
  const students = useLibraryStore((state) => state.students);
  const logs = useLibraryStore((state) => state.logs);
  const books = useLibraryStore((state) => state.books);
  const retryNetwork = useLibraryStore((state) => state.retryNetwork);
  const networkError = useLibraryStore((state) => state.networkError);
  const [query, setQuery] = React.useState('');
  const [selected, setSelected] = React.useState<StudentProfile | null>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return students;
    }
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(q) || student.id.toLowerCase().includes(q),
    );
  }, [students, query]);

  return (
    <ScreenContainer>
      <AppHeader title="Students" subtitle="Lookup student activity and status" />
      {networkError ? <ErrorBanner message={networkError} onRetry={retryNetwork} /> : null}
      <Searchbar placeholder="Search by name or ID" value={query} onChangeText={setQuery} />
      <FlatList
        data={filtered}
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
        renderItem={({ item }) => {
          const isInside = logs.some((log) => log.studentId === item.id && !log.exitTime);
          return (
            <Pressable onPress={() => setSelected(item)}>
               <AppCard title={item.name} subtitle={`${item.id} • ${item.department} • Semester ${item.semester}`}>
                <Chip compact>{isInside ? 'Inside' : 'Outside'}</Chip>
              </AppCard>
            </Pressable>
          );
        }}
      />

      <Modal visible={Boolean(selected)} animationType="slide" transparent onRequestClose={() => setSelected(null)}>
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {selected?.name}
            </Text>
            <Text>ID: {selected?.id}</Text>
            <Text>Department: {selected?.department}</Text>
            <Text>Semester: {selected?.semester}</Text>
            <Text style={styles.section}>Last 5 logs</Text>
            {logs
              .filter((log) => log.studentId === selected?.id)
              .slice(0, 5)
              .map((log) => (
                <Text key={log.id}>
                  {formatDate(log.entryTime)} • {log.entryTime} - {log.exitTime ?? '--'}
                </Text>
              ))}
            <Text style={styles.section}>Borrowed books</Text>
            {books
              .filter((book) => book.studentId === selected?.id && book.status !== 'Returned')
              .map((book) => (
                <Text key={book.id}>
                   {book.title} • Fine ₹{book.fineAmount ?? 0}
                </Text>
              ))}
            <Text style={styles.section}>
              Total fine ₹
              {books
                .filter((book) => book.studentId === selected?.id)
                 .reduce((sum, book) => sum + (book.fineAmount ?? 0), 0)}
            </Text>
            <Pressable onPress={() => setSelected(null)}>
              <Text style={styles.close}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: spacing.sm, gap: spacing.sm },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  modalTitle: { color: appColors.primary, fontWeight: '700' },
  section: { marginTop: spacing.sm, fontWeight: '700' },
  close: { color: appColors.primary, marginTop: spacing.sm, fontWeight: '700' },
});
