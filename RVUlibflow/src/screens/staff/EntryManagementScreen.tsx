import React from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { Divider, Modal, Portal, Snackbar, Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { CustomButton } from '../../components/CustomButton';
import { ErrorBanner } from '../../components/ErrorBanner';
import { InputField } from '../../components/InputField';
import { ListItem } from '../../components/ListItem';
import { ScreenContainer } from '../../components/ScreenContainer';
import { spacing } from '../../constants/theme';
import { appColors } from '../../theme';
import { QRScannerScreen } from './QRScannerScreen';
import { scanUsn } from '../../services/entryService';
import { useAuthStore } from '../../store/authStore';

type ScanResult = {
  visible: boolean;
  loading: boolean;
  action: 'entry_recorded' | 'exit_recorded' | 'error' | null;
  message: string;
  studentName?: string;
  studentUsn?: string;
  durationMinutes?: number;
};

export function EntryManagementScreen() {
  const [usn, setUsn] = React.useState('');
  const [toast, setToast] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);
  const [scannerVisible, setScannerVisible] = React.useState(false);
  const [currentInside, setCurrentInside] = React.useState<Array<{ entryLogId: string; student: { name: string; usn: string }; entryTime: string }>>([]);
  const [capacity, setCapacity] = React.useState(100);
  const [networkError, setNetworkError] = React.useState<string | null>(null);
  const [scanResult, setScanResult] = React.useState<ScanResult>({
    visible: false,
    loading: false,
    action: null,
    message: '',
  });
  
  const token = useAuthStore((state) => state.token);

  const loadInsideStudents = React.useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch('http://localhost:3000/api/entry/inside', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setCurrentInside(data.data.students || []);
        setCapacity(data.data.capacity || 100);
        setNetworkError(null);
      }
    } catch {
      setNetworkError('Unable to fetch current students inside');
    }
  }, [token]);

  React.useEffect(() => {
    loadInsideStudents();
  }, [loadInsideStudents]);

  const handleScanUsn = React.useCallback(async (scannedUsn: string) => {
    setScannerVisible(false);
    setScanResult({ visible: true, loading: true, action: null, message: 'Processing...' });
    
    try {
      const result = await scanUsn(scannedUsn, token || '');
      
      if (result.success && result.data) {
        setScanResult({
          visible: true,
          loading: false,
          action: result.data.action || null,
          message: result.message,
          studentName: result.data.student?.name,
          studentUsn: result.data.student?.usn,
          durationMinutes: result.data.durationMinutes,
        });
        loadInsideStudents();
      } else {
        setScanResult({
          visible: true,
          loading: false,
          action: 'error',
          message: result.message || 'An error occurred',
        });
      }
    } catch (error) {
      setScanResult({
        visible: true,
        loading: false,
        action: 'error',
        message: 'Failed to process scan. Please try again.',
      });
    }
  }, [token, loadInsideStudents]);

  const handleManualEntry = React.useCallback(async () => {
    if (!usn.trim()) {
      setToast('Please enter a USN');
      return;
    }
    await handleScanUsn(usn.trim().toUpperCase());
    setUsn('');
  }, [usn, handleScanUsn]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInsideStudents();
    setRefreshing(false);
  };

  return (
    <ScreenContainer>
      <AppHeader title="Entry Management" subtitle="Scan ID cards to record entry/exit" />
      {networkError ? <ErrorBanner message={networkError} onRetry={onRefresh} /> : null}

      <AppCard title="Quick Actions">
        <CustomButton label="Scan Student ID Card" onPress={() => setScannerVisible(true)} />
        <Text variant="bodySmall" style={styles.hint}>Position the QR code on the student's ID card in front of the camera</Text>
      </AppCard>

      <Divider style={styles.divider} />

      <AppCard title="Manual Entry" subtitle="Enter USN manually if QR is damaged">
        <InputField
          label="Student USN"
          value={usn}
          onChangeText={setUsn}
          placeholder="e.g. 1RV21CS001"
          autoCapitalize="characters"
        />
        <CustomButton label="Process Entry/Exit" onPress={handleManualEntry} />
      </AppCard>

      <AppCard 
        title={`Students Inside (${currentInside.length}/${capacity})`} 
        subtitle="Real-time count of students in library"
      >
        <FlatList
          data={currentInside}
          keyExtractor={(item) => item.entryLogId}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          renderItem={({ item }) => (
            <ListItem
              title={`${item.student?.name || 'Unknown'} (${item.student?.usn || 'N/A'})`}
              leftMeta={new Date(item.entryTime).toLocaleTimeString()}
              status="Inside"
            />
          )}
          ListEmptyComponent={<Text variant="bodyMedium">No students inside.</Text>}
        />
      </AppCard>

      <QRScannerScreen
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScanned={handleScanUsn}
        onInvalid={() => {
          setToast('Invalid QR code. Please scan a valid student ID card.');
          setScannerVisible(false);
        }}
      />

      <Portal>
        <Modal 
          visible={scanResult.visible} 
          onDismiss={() => setScanResult(prev => ({ ...prev, visible: false }))}
          contentContainerStyle={styles.modalContent}
        >
          {scanResult.loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={appColors.primary} />
              <Text variant="bodyLarge" style={styles.loadingText}>Processing...</Text>
            </View>
          ) : (
            <View style={styles.resultContainer}>
              <Text variant="headlineSmall" style={[
                styles.resultTitle,
                scanResult.action === 'exit_recorded' && styles.exitTitle,
                scanResult.action === 'error' && styles.errorTitle,
              ]}>
                {scanResult.action === 'entry_recorded' ? '✅ Entry Recorded' : 
                 scanResult.action === 'exit_recorded' ? '🚪 Exit Recorded' : 
                 '⚠️ Notice'}
              </Text>
              <Text variant="bodyLarge" style={styles.resultMessage}>{scanResult.message}</Text>
              {scanResult.studentName && (
                <View style={styles.studentInfo}>
                  <Text variant="titleMedium">Student: {scanResult.studentName}</Text>
                  <Text variant="bodyMedium">USN: {scanResult.studentUsn}</Text>
                  {scanResult.durationMinutes !== undefined && (
                    <Text variant="bodySmall" style={styles.duration}>
                      Time spent: {scanResult.durationMinutes} minute(s)
                    </Text>
                  )}
                </View>
              )}
              <CustomButton 
                label="Done" 
                onPress={() => setScanResult(prev => ({ ...prev, visible: false }))}
              />
            </View>
          )}
        </Modal>
      </Portal>

      <Snackbar visible={Boolean(toast)} onDismiss={() => setToast('')} duration={3000}>
        {toast}
      </Snackbar>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hint: {
    color: appColors.mutedText,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  divider: {
    marginVertical: spacing.md,
  },
  modalContent: {
    backgroundColor: appColors.surface,
    padding: spacing.xl,
    margin: spacing.lg,
    borderRadius: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    marginTop: spacing.md,
  },
  resultContainer: {
    alignItems: 'center',
    gap: spacing.md,
  },
  resultTitle: {
    textAlign: 'center',
    color: appColors.primary,
  },
  exitTitle: {
    color: appColors.secondary,
  },
  errorTitle: {
    color: appColors.danger,
  },
  resultMessage: {
    textAlign: 'center',
    color: appColors.text,
  },
  studentInfo: {
    alignItems: 'center',
    backgroundColor: appColors.background,
    padding: spacing.md,
    borderRadius: 8,
    width: '100%',
  },
  duration: {
    color: appColors.mutedText,
    marginTop: spacing.xs,
  },
});
