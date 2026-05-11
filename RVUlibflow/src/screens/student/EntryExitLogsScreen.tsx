import React from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { ErrorBanner } from '../../components/ErrorBanner';
import { ListItem } from '../../components/ListItem';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { useAuthStore } from '../../store/authStore';
import { useLibraryStore } from '../../store/libraryStore';
import { formatDate } from '../../utils/dateTime';

function toDuration(entryTime: string, exitTime?: string) {
  if (!exitTime) return '—';
  const entry = new Date(entryTime);
  const exit = new Date(exitTime);
  if (isNaN(entry.getTime()) || isNaN(exit.getTime())) return '—';
  const mins = Math.floor((exit.getTime() - entry.getTime()) / 60000);
  if (mins <= 0) return '—';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

export function EntryExitLogsScreen() {
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = React.useState(false);
  const userName = useAuthStore((state) => state.userName);
  const students = useLibraryStore((state) => state.students);
  const logs = useLibraryStore((state) => state.logs);
  const error = useLibraryStore((state) => state.error);
  const networkError = useLibraryStore((state) => state.networkError);
  const retryNetwork = useLibraryStore((state) => state.retryNetwork);
  const fallbackId = students[0]?.id;
  const studentId = students.find((student) => student.name === userName)?.id ?? fallbackId;
  const myLogs = logs.filter((log) => log.studentId === studentId);

  const onRefresh = async () => {
    setRefreshing(true);
    await retryNetwork();
    setRefreshing(false);
  };

  return (
    <ScreenContainer>
      <AppHeader title="Entry/Exit Logs" subtitle="Your attendance history" />
      {error && !networkError ? <ErrorBanner message={error} onRetry={onRefresh} /> : null}
      {networkError ? <ErrorBanner message={networkError} onRetry={onRefresh} /> : null}
      <AppCard title={`Records (${myLogs.length})`}>
        <FlatList
          data={myLogs}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} colors={[colors.accent]} />}
          renderItem={({ item: log }) => (
            <ListItem
              title={formatDate(log.entryTime)}
              leftMeta={`In: ${log.entryTime}`}
              rightMeta={`Out: ${log.exitTime ?? '--'} | Duration: ${toDuration(log.entryTime, log.exitTime)}`}
            />
          )}
          ListEmptyComponent={<Text variant="bodyMedium">No logs available.</Text>}
        />
      </AppCard>
    </ScreenContainer>
  );
}
