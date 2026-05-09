import React from 'react';
import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { CustomButton } from '../../components/CustomButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { appColors } from '../../theme';

export function StudentQRScreen() {
  const userEmail = useAuthStore((state) => state.userEmail);
  const userName = useAuthStore((state) => state.userName);
  const studentId = React.useMemo(() => {
    const id = (userEmail.split('@')[0] || 'rvu-user').toUpperCase().replace(/[^A-Z0-9]/g, '');
    return id || 'RVUUSER';
  }, [userEmail]);
  const [refreshKey, setRefreshKey] = React.useState(0);

  const qrValue = JSON.stringify({ studentId, timestamp: Date.now(), key: refreshKey });

  return (
    <ScreenContainer>
      <AppHeader title="My QR" subtitle="Show this QR to staff at entry/exit" />
      <AppCard title="Student QR Pass">
        <View style={styles.qrWrap}>
          <QRCode
            value={qrValue}
            size={220}
            backgroundColor="#ffffff"
            color="#000000"
          />
        </View>
        <Text style={styles.name}>{userName}</Text>
        <Text style={styles.id}>{studentId}</Text>
        <CustomButton label="Refresh" onPress={() => setRefreshKey(k => k + 1)} />
      </AppCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  qrWrap: {
    alignItems: 'center',
    marginVertical: spacing.md,
    backgroundColor: '#ffffff',
    padding: 8,
    borderRadius: 8,
  },
  name: {
    fontWeight: '700',
    color: appColors.primary,
    textAlign: 'center',
  },
  id: {
    color: appColors.mutedText,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
});
