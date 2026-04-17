import React, { useRef, useCallback } from 'react';
import { StyleSheet, View, Image } from 'react-native';
import QRCode from 'qrcode';
import { Text } from 'react-native-paper';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { CustomButton } from '../../components/CustomButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { appColors } from '../../theme';

export function StudentQRScreen() {
  const email = useAuthStore((state) => state.email);
  const userName = useAuthStore((state) => state.userName);
  const [qrDataUrl, setQrDataUrl] = React.useState<string>('');
  const viewShotRef = useRef<View>(null);
  const studentId = React.useMemo(() => {
    const id = (email.split('@')[0] || 'rvu-user').toUpperCase().replace(/[^A-Z0-9]/g, '');
    return id || 'RVUUSER';
  }, [email]);

  const generateQR = useCallback(async () => {
    try {
      const qrValue = JSON.stringify({ studentId, timestamp: Date.now() });
      const dataUrl = await QRCode.toDataURL(qrValue, {
        width: 220,
        margin: 2,
        color: { dark: '#000000', light: '#ffffff' },
      });
      setQrDataUrl(dataUrl);
    } catch (error) {
      console.error('QR generation error:', error);
    }
  }, [studentId]);

  React.useEffect(() => {
    generateQR();
  }, [generateQR]);

  return (
    <ScreenContainer>
      <AppHeader title="My QR" subtitle="Show this QR to staff at entry/exit" />
      <AppCard title="Student QR Pass">
        <View style={styles.qrWrap} ref={viewShotRef}>
          {qrDataUrl ? (
            <Image source={{ uri: qrDataUrl }} style={styles.qrImage} />
          ) : null}
        </View>
        <Text style={styles.name}>{userName}</Text>
        <Text style={styles.id}>{studentId}</Text>
        <CustomButton label="Refresh" onPress={generateQR} />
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
  qrImage: {
    width: 220,
    height: 220,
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
