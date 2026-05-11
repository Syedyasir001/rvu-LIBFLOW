import React from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Chip, Searchbar } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AnimatedCard } from '../../components/AnimatedCard';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing, radius, borderWidth } from '../../constants/theme';
import { useLibraryStore } from '../../store/libraryStore';
import { scale } from '../../utils/responsive';
import type { BookItem } from '../../types/models';

export function BookCatalogueScreen() {
  const { colors, isDark } = useTheme();
  const catalogue = useLibraryStore(state => state.catalogue);
  const [query, setQuery] = React.useState('');
  const [selected, setSelected] = React.useState<BookItem | null>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalogue;
    return catalogue.filter(
      book => book.title.toLowerCase().includes(q) || book.author.toLowerCase().includes(q),
    );
  }, [catalogue, query]);

  return (
    <ScreenContainer>
      <AppHeader title="Catalogue" subtitle="Search and explore all books" glass />
      <Searchbar
        placeholder="Search by title or author"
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
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <AnimatedCard glass onPress={() => setSelected(item)} style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={[fonts.bodyBold, styles.bookTitle, { color: colors.text }]}>
                {item.title}
              </Text>
              <Text style={[fonts.body, styles.bookAuthor, { color: colors.mutedText }]}>
                {item.author}
              </Text>
              <View style={styles.row}>
                <Text style={[fonts.caption, styles.meta, { color: colors.mutedText }]}>
                  Available: {item.availableCopies}/{item.totalCopies}
                </Text>
                <Chip
                  compact
                  style={[
                    styles.chip,
                    {
                      backgroundColor: item.availableCopies > 0
                        ? `${colors.success}18`
                        : `${colors.danger}18`,
                    },
                  ]}
                  textStyle={[
                    styles.chipText,
                    {
                      color: item.availableCopies > 0 ? colors.success : colors.danger,
                    },
                  ]}
                >
                  {item.availableCopies > 0 ? 'Available' : 'Unavailable'}
                </Chip>
              </View>
            </View>
          </AnimatedCard>
        )}
      />

      <Modal
        visible={Boolean(selected)}
        animationType="fade"
        transparent
        onRequestClose={() => setSelected(null)}
      >
        <Pressable style={styles.modalBg} onPress={() => setSelected(null)}>
          <Pressable style={styles.modalContainer} onPress={() => {}}>
            <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[fonts.display, styles.modalTitle, { color: colors.text }]}>
                {selected?.title}
              </Text>
              <View style={styles.modalMeta}>
                {[
                  { label: 'Author', value: selected?.author },
                  { label: 'ISBN', value: selected?.isbn },
                  { label: 'Total Copies', value: selected?.totalCopies },
                  { label: 'Available', value: selected?.availableCopies },
                ].map(({ label, value }) => (
                  <View key={label} style={styles.metaRow}>
                    <Text style={[fonts.caption, styles.metaLabel, { color: colors.mutedText }]}>
                      {label}
                    </Text>
                    <Text style={[fonts.bodyMedium, styles.metaValue, { color: colors.text }]}>
                      {value}
                    </Text>
                  </View>
                ))}
              </View>
              <Pressable
                onPress={() => setSelected(null)}
                style={[styles.closeButton, { backgroundColor: colors.accent }]}
              >
                <Text style={[fonts.bodyMedium, styles.closeText, { color: colors.surface }]}>
                  Close
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  card: {
    marginHorizontal: 0,
  },
  cardContent: {
    gap: spacing.xs,
  },
  bookTitle: {
    fontSize: fontSize.lg,
    letterSpacing: -0.2,
  },
  bookAuthor: {
    fontSize: fontSize.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  meta: {
    fontSize: fontSize.xs,
  },
  chip: {
    height: 24,
  },
  chipText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  searchbar: {
    marginTop: 8,
    borderRadius: radius.md,
    borderWidth: borderWidth.default,
    marginBottom: spacing.sm,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 400,
  },
  modalCard: {
    borderRadius: radius.xl,
    borderWidth: borderWidth.thin,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  modalTitle: {
    fontSize: fontSize.xl,
    letterSpacing: -0.5,
  },
  modalMeta: {
    gap: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: fontSize.xs,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  metaValue: {
    fontSize: fontSize.md,
  },
  closeButton: {
    paddingVertical: scale(12),
    alignItems: 'center',
    borderRadius: radius.md,
  },
  closeText: {
    fontSize: fontSize.md,
  },
});
