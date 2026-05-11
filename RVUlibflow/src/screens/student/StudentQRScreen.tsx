import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { AppCard } from '../../components/AppCard';
import { AppHeader } from '../../components/AppHeader';
import { CustomButton } from '../../components/CustomButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing, radius } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { scale } from '../../utils/responsive';

export function StudentQRScreen() {
  const { colors } = useTheme();
  const userEmail = useAuthStore((state) => state.userEmail);
  const userName = useAuthStore((state) => state.userName);
  const studentId = React.useMemo(() => {
    return (userEmail.split('@')[0] || 'rvu-user').toUpperCase().replace(/[^A-Z0-9]/g, '') || 'RVUUSER';
  }, [userEmail]);
  const [refreshKey, setRefreshKey] = React.useState(0);
  const qrValue = JSON.stringify({ studentId, timestamp: Date.now(), key: refreshKey });

  return (
    <ScreenContainer>
      <AppHeader title="My QR" subtitle="Show this QR to staff at entry/exit" />
      <View style={styles.wrap}>
        <AppCard title="Student QR Pass" glass>
          <View style={[styles.qrWrap, { backgroundColor: colors.surface }]}>
            <QRCode value={qrValue} size={scale(220)} backgroundColor={colors.surface} color={colors.text} />
          </View>
          <Text style={[fonts.display, styles.name, { color: colors.text }]}>
            {userName}
          </Text>
          <Text style={[fonts.caption, styles.id, { color: colors.mutedText }]}>
            {studentId}
          </Text>
          <CustomButton label="Refresh QR" onPress={() => setRefreshKey(k => k + 1)} mode="outline" />
        </AppCard>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  qrWrap: {
    alignItems: 'center',
    marginVertical: spacing.md,
    padding: scale(12),
    borderRadius: radius.md,
    alignSelf: 'center',
  },
  name: {
    fontSize: fontSize.xl,
    letterSpacing: -0.3,
    textAlign: 'center',
    fontWeight: '700',
  },
  id: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    marginBottom: spacing.md,
    letterSpacing: 0.5,
  },
});
