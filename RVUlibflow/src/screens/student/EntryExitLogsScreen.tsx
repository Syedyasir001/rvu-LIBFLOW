import React from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { ErrorBanner } from '../../components/ErrorBanner';
import { ListItem } from '../../components/ListItem';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useAuthStore } from '../../store/authStore';
import { useLibraryStore } from '../../store/libraryStore';
import { formatDate } from '../../utils/dateTime';

function toDuration(entryTime: string, exitTime?: string) {
  if (!exitTime) {
    return '—';
  }
  const [eh, em] = entryTime.split(':').map(Number);
  const [xh, xm] = exitTime.split(':').map(Number);
  const mins = xh * 60 + xm - (eh * 60 + em);
  if (mins <= 0) {
    return '—';
  }
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

export function EntryExitLogsScreen() {
  const [refreshing, setRefreshing] = React.useState(false);
  const userName = useAuthStore((state) => state.userName);
  const students = useLibraryStore((state) => state.students);
  const logs = useLibraryStore((state) => state.logs);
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
      {networkError ? <ErrorBanner message={networkError} onRetry={onRefresh} /> : null}
      <AppCard title={`Records (${myLogs.length})`}>
        <FlatList
          data={myLogs}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item: log }) => (
            <ListItem
              title={formatDate(log.date)}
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
