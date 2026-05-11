import React from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { CheckCircle } from 'lucide-react-native';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing } from '../../constants/theme';
import { useLibraryStore } from '../../store/libraryStore';
import { formatDate, todayDate } from '../../utils/dateTime';
import { scale } from '../../utils/responsive';

function getOverdueDays(dueDate: string) {
  const diff = new Date(todayDate()).getTime() - new Date(dueDate).getTime();
  return diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : 0;
}

export function OverdueReportScreen() {
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = React.useState(false);

  const books = useLibraryStore((state) => state.books);
  const hydrate = useLibraryStore((state) => state.hydrate);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await hydrate();
    setRefreshing(false);
  }, [hydrate]);

  const overdue = React.useMemo(
    () => books
      .filter((book) => book.status === 'Overdue')
      .sort((a, b) => getOverdueDays(b.dueDate) - getOverdueDays(a.dueDate)),
    [books],
  );

  return (
    <ScreenContainer>
      <AppHeader title="Overdue Report" subtitle="Most overdue items first" />
      <FlatList
        data={overdue}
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
        ListEmptyComponent={
          <View style={styles.empty}>
            <CheckCircle size={scale(48)} color={colors.success} />
            <Text style={[fonts.bodyMedium, { color: colors.mutedText, marginTop: spacing.sm }]}>
              No overdue books
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const days = getOverdueDays(item.dueDate);
          return (
            <AppCard title={item.title} subtitle={`${item.studentName} (${item.studentId})`} glass accentColor={days > 14 ? colors.danger : days > 7 ? colors.warning : colors.accent}>
              <View style={styles.details}>
                <Text style={[fonts.caption, { color: colors.mutedText, fontSize: fontSize.xs }]}>
                  Due: {formatDate(item.dueDate)}
                </Text>
                <Text style={[fonts.bodyBold, { color: days > 14 ? colors.danger : colors.warning, fontSize: fontSize.sm }]}>
                  {days} day{days > 1 ? 's' : ''} overdue
                </Text>
                <Text style={[fonts.bodyBold, { color: colors.accent, fontSize: fontSize.md }]}>
                  Fine: \u20B9{item.fineAmount ?? 0}
                </Text>
              </View>
            </AppCard>
          );
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  details: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 80,
  },
});