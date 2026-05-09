import React from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Chip, Searchbar, Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { ScreenContainer } from '../../components/ScreenContainer';
import { AnimatedCard } from '../../components/AnimatedCard';
import { spacing } from '../../constants/theme';
import { useLibraryStore } from '../../store/libraryStore';
import { appColors } from '../../theme';
import type { BookItem } from '../../types/models';

export function BookCatalogueScreen() {
  const catalogue = useLibraryStore(state => state.catalogue);
  const [query, setQuery] = React.useState('');
  const [selected, setSelected] = React.useState<BookItem | null>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return catalogue;
    }
    return catalogue.filter(
      book =>
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q),
    );
  }, [catalogue, query]);

  return (
    <ScreenContainer>
      <AppHeader
        title="Catalogue"
        subtitle="Search and explore all books"
        glass={true}
      />
      <Searchbar
        placeholder="Search by title or author"
        value={query}
        onChangeText={setQuery}
        mode="view"
        style={styles.searchbar}
      />
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <AnimatedCard
            glass={true}
            onPress={() => setSelected(item)}
            style={styles.animatedCard}
          >
            <AppCard title={item.title} subtitle={item.author} glass={true}>
              <View style={styles.row}>
                <Text style={styles.meta}>
                  Available copies: {item.availableCopies}
                </Text>
                <Chip compact>
                  {item.availableCopies > 0 ? 'Available' : 'Unavailable'}
                </Chip>
              </View>
            </AppCard>
          </AnimatedCard>
        )}
      />

      <Modal
        visible={Boolean(selected)}
        animationType="fade"
        transparent
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.modalBg}>
          <AnimatedCard glass={true} style={styles.modalContainer}>
            <View style={styles.modalCard}>
              <Text variant="titleLarge" style={styles.modalTitle}>
                {selected?.title}
              </Text>
              <Text>Author: {selected?.author}</Text>
              <Text>ISBN: {selected?.isbn}</Text>
              <Text>Total copies: {selected?.totalCopies}</Text>
              <Text>Available: {selected?.availableCopies}</Text>
              <Pressable
                onPress={() => setSelected(null)}
                style={styles.closeButton}
              >
                <Text style={styles.close}>Close</Text>
              </Pressable>
            </View>
          </AnimatedCard>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  meta: {
    color: appColors.mutedText,
  },
  searchbar: {
    marginTop: 8,
    marginHorizontal: -12, // Compensate for container padding
    borderRadius: 20,
  },
  animatedCard: {
    marginHorizontal: 12,
    marginVertical: 4,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    margin: 20,
    width: '80%',
    maxWidth: 400,
  },
  modalCard: {
    backgroundColor: appColors.glass,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: appColors.border,
    padding: spacing.lg,
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  modalTitle: {
    color: appColors.text,
    fontWeight: '700',
  },
  closeButton: {
    marginTop: spacing.lg,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: appColors.accent,
    borderRadius: 12,
  },
  close: {
    color: appColors.background,
    fontWeight: '600',
  },
});
