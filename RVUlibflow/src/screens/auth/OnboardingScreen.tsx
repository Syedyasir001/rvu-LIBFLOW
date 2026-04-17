import React from 'react';
import { StyleSheet, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Text } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { CustomButton } from '../../components/CustomButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { appColors } from '../../theme';
import type { AuthStackParamList } from '../../types/navigation';

const slides = [
  {
    icon: 'qr-code-outline',
    title: 'Scan in, scan out',
    description: 'Use QR for fast library entry and exit.',
  },
  {
    icon: 'book-outline',
    title: 'Track your books',
    description: 'See active loans, due dates, and history.',
  },
  {
    icon: 'notifications-outline',
    title: 'Never miss a due date',
    description: 'Get alerts for due and overdue books.',
  },
];

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

export function OnboardingScreen({ navigation }: Props) {
  const [index, setIndex] = React.useState(0);
  const completeOnboarding = useAuthStore(state => state.completeOnboarding);
  const slide = slides[index];

  const finish = async () => {
    await completeOnboarding();
    navigation.replace('RoleSelection');
  };

  return (
    <ScreenContainer>
      <View style={[styles.wrap, styles.glassWrap]}>
        <View style={styles.iconWrap}>
          <Ionicons name={slide.icon} size={72} color={appColors.text} />
        </View>
        <Text variant="headlineSmall" style={styles.title}>
          {slide.title}
        </Text>
        <Text variant="bodyLarge" style={styles.desc}>
          {slide.description}
        </Text>

        <View style={styles.actions}>
          <CustomButton
            label="Skip"
            mode="outlined"
            onPress={finish}
            style={styles.outlinedButton}
          />
          {index < slides.length - 1 ? (
            <CustomButton
              label="Next"
              onPress={() => setIndex(prev => prev + 1)}
              style={styles.containedButton}
            />
          ) : (
            <CustomButton
              label="Get Started"
              onPress={finish}
              style={styles.containedButton}
            />
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  glassWrap: {
    backgroundColor: appColors.glass,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: appColors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  iconWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    color: appColors.text,
    fontWeight: '700',
    textAlign: 'center',
  },
  desc: {
    color: appColors.mutedText,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
  actions: {
    width: '100%',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  outlinedButton: {
    borderColor: appColors.border,
  },
  containedButton: {
    backgroundColor: appColors.accent,
  },
});
