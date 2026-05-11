import React from 'react';
import { FlatList, Modal, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Searchbar } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing, radius, borderWidth } from '../../constants/theme';
import { useLibraryStore } from '../../store/libraryStore';
import { formatDate } from '../../utils/dateTime';
import { scale } from '../../utils/responsive';
import type { StudentProfile } from '../../types/models';

export function StudentLookupScreen() {
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [selected, setSelected] = React.useState<StudentProfile | null>(null);

  const students = useLibraryStore((state) => state.students);
  const logs = useLibraryStore((state) => state.logs);
  const books = useLibraryStore((state) => state.books);
  const hydrate = useLibraryStore((state) => state.hydrate);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await hydrate();
    setRefreshing(false);
  }, [hydrate]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (student) => student.name.toLowerCase().includes(q) || student.id.toLowerCase().includes(q),
    );
  }, [students, query]);

  return (
    <ScreenContainer>
      <AppHeader title="Students" subtitle="Lookup student activity and status" />
      <Searchbar
        placeholder="Search by name or ID"
        value={query}
        onChangeText={setQuery}
        mode="view"
        style={[styles.searchbar, { backgroundColor: colors.glass, borderColor: colors.border }]}
        inputStyle={{ color: colors.text }}
        iconColor={colors.mutedText}
        placeholderTextColor={colors.mutedText}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
        ListEmptyComponent={<Text style={[fonts.body, { color: colors.mutedText }]}>No students found.</Text>}
        renderItem={({ item }) => {
          const isInside = logs.some((log) => log.studentId === item.id && !log.exitTime);
          return (
            <Pressable onPress={() => setSelected(item)}>
              <AppCard title={item.name} subtitle={`${item.id}  ${item.department}  Sem ${item.semester}`} glass>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                  <View style={[styles.statusDot, { backgroundColor: isInside ? colors.success : colors.mutedText }]} />
                  <Text style={[fonts.caption, { color: isInside ? colors.success : colors.mutedText, fontSize: fontSize.xs }]}>
                    {isInside ? 'Inside' : 'Outside'}
                  </Text>
                </View>
              </AppCard>
            </Pressable>
          );
        }}
      />

      <Modal visible={Boolean(selected)} animationType="slide" transparent onRequestClose={() => setSelected(null)}>
        <Pressable style={styles.modalBg} onPress={() => setSelected(null)}>
          <Pressable onPress={() => {}} style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={[fonts.display, styles.modalTitle, { color: colors.text }]}>
              {selected?.name}
            </Text>
            <View style={styles.detailGrid}>
              {[
                { label: 'ID', value: selected?.id },
                { label: 'Department', value: selected?.department },
                { label: 'Semester', value: selected?.semester },
              ].map(({ label, value }) => (
                <View key={label} style={styles.detailRow}>
                  <Text style={[fonts.caption, { color: colors.mutedText, fontSize: fontSize.xs, letterSpacing: 0.5, textTransform: 'uppercase' }]}>
                    {label}
                  </Text>
                  <Text style={[fonts.bodyMedium, { color: colors.text, fontSize: fontSize.md }]}>
                    {value}
                  </Text>
                </View>
              ))}
            </View>

            <Text style={[fonts.bodyBold, styles.section, { color: colors.text }]}>
              Last 5 logs
            </Text>
            {logs
              .filter((log) => log.studentId === selected?.id)
              .slice(0, 5)
              .map((log) => (
                <Text key={log.id} style={[fonts.caption, { color: colors.mutedText, fontSize: fontSize.xs }]}>
                  {formatDate(log.entryTime)}  {log.entryTime} - {log.exitTime ?? '--'}
                </Text>
              ))}

            <Text style={[fonts.bodyBold, styles.section, { color: colors.text }]}>
              Borrowed books
            </Text>
            {books
              .filter((book) => book.studentId === selected?.id && book.status !== 'Returned')
              .map((book) => (
                <Text key={book.id} style={[fonts.caption, { color: colors.text, fontSize: fontSize.xs }]}>
                  {book.title}  Fine \u20B9{book.fineAmount ?? 0}
                </Text>
              ))}

            <Text style={[fonts.bodyBold, styles.totalFine, { color: colors.accent }]}>
              Total fine: \u20B9
              {books
                .filter((book) => book.studentId === selected?.id)
                .reduce((sum, book) => sum + (book.fineAmount ?? 0), 0)}
            </Text>

            <Pressable onPress={() => setSelected(null)} style={[styles.closeBtn, { backgroundColor: colors.accent }]}>
              <Text style={[fonts.bodyMedium, { color: colors.surface, fontSize: fontSize.md }]}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: spacing.sm, gap: spacing.sm },
  searchbar: {
    borderRadius: radius.md,
    borderWidth: borderWidth.default,
    marginBottom: spacing.sm,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.xs,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: fontSize.xl,
    letterSpacing: -0.5,
    marginBottom: spacing.sm,
  },
  detailGrid: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  section: {
    fontSize: fontSize.sm,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  totalFine: {
    fontSize: fontSize.md,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  closeBtn: {
    paddingVertical: scale(12),
    alignItems: 'center',
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
});