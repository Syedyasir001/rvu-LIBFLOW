import React from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Text } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppHeader } from '../../components/AppHeader';
import { ScreenContainer } from '../../components/ScreenContainer';
import { radius, spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { appColors } from '../../theme';
import type { AuthStackParamList, UserRole } from '../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'RoleSelection'>;

type RoleCardProps = {
  role: UserRole;
  title: string;
  subtitle: string;
  icon: string;
  delay: number;
  onPress: (role: UserRole) => void;
};

function RoleCard({ role, title, subtitle, icon, delay, onPress }: RoleCardProps) {
  const translateY = React.useRef(new Animated.Value(20)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;
  const scale = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 320,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 320,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }, { scale }] }}>
      <Pressable
        onPress={() => onPress(role)}
        onPressIn={() =>
          Animated.spring(scale, { toValue: 0.98, useNativeDriver: true }).start()
        }
        onPressOut={() =>
          Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()
        }
        style={styles.card}
      >
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={24} color={appColors.primary} />
        </View>
        <Text variant="titleMedium" style={styles.cardTitle}>
          {title}
        </Text>
        <Text variant="bodyMedium" style={styles.cardSubtitle}>
          {subtitle}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function RoleSelectionScreen({ navigation }: Props) {
  const setSelectedRole = useAuthStore((state) => state.setSelectedRole);

  const onSelectRole = React.useCallback(
    (role: UserRole) => {
      setSelectedRole(role);
      navigation.navigate('AuthOptions', { role });
    },
    [navigation, setSelectedRole],
  );

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <AppHeader title="Choose your role" subtitle="Select how you want to use RVUlibflow" />
        <RoleCard
          role="student"
          title="Student"
          subtitle="View visits, borrowed books and profile"
          icon="school-outline"
          delay={0}
          onPress={onSelectRole}
        />
        <RoleCard
          role="staff"
          title="Staff"
          subtitle="Manage entry/exit and borrowing records"
          icon="id-card-outline"
          delay={120}
          onPress={onSelectRole}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.md,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: appColors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: appColors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
    gap: spacing.sm,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E9EEF4',
  },
  cardTitle: {
    color: appColors.primary,
    fontWeight: '700',
  },
  cardSubtitle: {
    color: appColors.mutedText,
  },
});
