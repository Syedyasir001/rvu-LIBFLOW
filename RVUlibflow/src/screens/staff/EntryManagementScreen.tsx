import React from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Divider, Modal, Portal, Snackbar } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { CustomButton } from '../../components/CustomButton';
import { InputField } from '../../components/InputField';
import { ListItem } from '../../components/ListItem';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing, radius } from '../../constants/theme';
import { QRScannerScreen } from './QRScannerScreen';
import { scanUsn, getInsideStudents } from '../../services/entryService';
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
  const { colors } = useTheme();
  const [usn, setUsn] = React.useState('');
  const [toast, setToast] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);
  const [scannerVisible, setScannerVisible] = React.useState(false);
  const [scanMode, setScanMode] = React.useState<'entry' | 'exit'>('entry');
  const [currentInside, setCurrentInside] = React.useState<Array<{ entryLogId: string; student: { name: string; usn: string }; entryTime: string }>>([]);
  const [capacity, setCapacity] = React.useState(100);
  const [scanResult, setScanResult] = React.useState<ScanResult>({
    visible: false, loading: false, action: null, message: '',
  });

  const token = useAuthStore((state) => state.token);

  const loadInsideStudents = React.useCallback(async () => {
    if (!token) return;
    try {
      const result = await getInsideStudents(token);
      if (result.success && result.data) {
        setCurrentInside(result.data.students || []);
        setCapacity(result.data.capacity || 100);
      }
    } catch {
      // silently fail on refresh
    }
  }, [token]);

  React.useEffect(() => { loadInsideStudents(); }, [loadInsideStudents]);

  const handleScanUsn = React.useCallback(async (scannedUsn: string) => {
    setScannerVisible(false);
    setScanResult({ visible: true, loading: true, action: null, message: 'Processing...' });
    try {
      const result = await scanUsn(scannedUsn, token || '');
      if (result.success && result.data) {
        setScanResult({
          visible: true, loading: false,
          action: scanMode === 'entry' ? 'entry_recorded' : result.data.action || 'exit_recorded',
          message: result.message,
          studentName: result.data.student?.name,
          studentUsn: result.data.student?.usn,
          durationMinutes: result.data.durationMinutes,
        });
        loadInsideStudents();
      } else {
        setScanResult({ visible: true, loading: false, action: 'error', message: result.message || 'An error occurred' });
      }
    } catch {
      setScanResult({ visible: true, loading: false, action: 'error', message: 'Failed to process scan.' });
    }
  }, [token, scanMode, loadInsideStudents]);

  const handleManualEntry = React.useCallback(async () => {
    if (!usn.trim()) { setToast('Please enter a USN'); return; }
    await handleScanUsn(usn.trim().toUpperCase());
    setUsn('');
  }, [usn, handleScanUsn]);

  const openScanner = (mode: 'entry' | 'exit') => {
    setScanMode(mode);
    setScannerVisible(true);
  };

  const onRefresh = async () => { setRefreshing(true); await loadInsideStudents(); setRefreshing(false); };

  return (
    <ScreenContainer>
      <AppHeader title="Entry Management" subtitle="Record student entry and exit" />

      <AppCard title="Scan ID Card" glass>
        <View style={styles.buttonRow}>
          <CustomButton
            label="Entry"
            onPress={() => openScanner('entry')}
            mode="primary"
            style={{ flex: 1 }}
          />
          <CustomButton
            label="Exit"
            onPress={() => openScanner('exit')}
            mode="outline"
            style={{ flex: 1 }}
          />
        </View>
        <Text style={[fonts.caption, styles.hint, { color: colors.mutedText }]}>
          Tap a button then scan the student's QR code
        </Text>
      </AppCard>

      <Divider style={[styles.divider, { backgroundColor: colors.border }]} />

      <AppCard title="Manual Entry" subtitle="Enter USN manually" glass>
        <InputField label="Student USN" value={usn} onChangeText={setUsn} placeholder="e.g. 1RV21CS001" autoCapitalize="characters" glass />
        <View style={styles.buttonRow}>
          <CustomButton
            label="Record Entry"
            onPress={handleManualEntry}
            mode="primary"
            style={{ flex: 1 }}
          />
          <CustomButton
            label="Record Exit"
            onPress={handleManualEntry}
            mode="outline"
            style={{ flex: 1 }}
          />
        </View>
      </AppCard>

      <AppCard title={`Students Inside (${currentInside.length}/${capacity})`} subtitle="Real-time count" glass>
        <FlatList
          data={currentInside}
          keyExtractor={(item) => item.entryLogId}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} colors={[colors.accent]} />}
          renderItem={({ item }) => (
            <ListItem
              title={`${item.student?.name || 'Unknown'} (${item.student?.usn || 'N/A'})`}
              leftMeta={new Date(item.entryTime).toLocaleTimeString()}
              status="Inside"
              statusColor={colors.success}
            />
          )}
          ListEmptyComponent={<Text style={[fonts.body, { color: colors.mutedText }]}>No students inside.</Text>}
        />
      </AppCard>

      <QRScannerScreen
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScanned={handleScanUsn}
        onInvalid={() => { setToast('Invalid QR code'); setScannerVisible(false); }}
      />

      <Portal>
        <Modal visible={scanResult.visible} onDismiss={() => setScanResult(prev => ({ ...prev, visible: false }))}
          contentContainerStyle={[styles.modalContent, { backgroundColor: colors.surface }]}>
          {scanResult.loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.accent} />
              <Text style={[fonts.bodyMedium, { color: colors.text, marginTop: spacing.md }]}>Processing...</Text>
            </View>
          ) : (
            <View style={styles.resultContainer}>
              <Text style={[fonts.display, styles.resultTitle, {
                color: scanResult.action === 'entry_recorded' ? colors.success :
                       scanResult.action === 'exit_recorded' ? colors.accent : colors.danger
              }]}>
                {scanResult.action === 'entry_recorded' ? 'Entry Recorded' :
                 scanResult.action === 'exit_recorded' ? 'Exit Recorded' : 'Notice'}
              </Text>
              <Text style={[fonts.body, { color: colors.mutedText, textAlign: 'center' }]}>{scanResult.message}</Text>
              {scanResult.studentName && (
                <View style={[styles.studentInfo, { backgroundColor: colors.background }]}>
                  <Text style={[fonts.bodyBold, { color: colors.text }]}>Student: {scanResult.studentName}</Text>
                  <Text style={[fonts.caption, { color: colors.mutedText }]}>USN: {scanResult.studentUsn}</Text>
                  {scanResult.durationMinutes !== undefined && (
                    <Text style={[fonts.caption, { color: colors.mutedText, marginTop: spacing.xs }]}>
                      Time spent: {scanResult.durationMinutes} minute(s)
                    </Text>
                  )}
                </View>
              )}
              <CustomButton label="Done" onPress={() => setScanResult(prev => ({ ...prev, visible: false }))} />
            </View>
          )}
        </Modal>
      </Portal>

      <Snackbar visible={Boolean(toast)} onDismiss={() => setToast('')} duration={3000}
        style={{ borderRadius: radius.md }}>
        {toast}
      </Snackbar>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  hint: {
    fontSize: fontSize.xs,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  divider: {
    marginVertical: spacing.md,
    height: 1,
  },
  modalContent: {
    padding: spacing.xl,
    margin: spacing.lg,
    borderRadius: radius.xl,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  resultContainer: {
    alignItems: 'center',
    gap: spacing.md,
  },
  resultTitle: {
    fontSize: fontSize.xxl,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  studentInfo: {
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    width: '100%',
  },
});