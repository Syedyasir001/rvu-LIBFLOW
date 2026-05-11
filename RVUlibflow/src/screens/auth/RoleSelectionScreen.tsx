import React, { useEffect, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { GraduationCap, IdCard } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { radius, spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { scale } from '../../utils/responsive';
import type { AuthStackParamList, UserRole } from '../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'RoleSelection'>;

type RoleCardProps = {
  role: UserRole;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  delay: number;
  onPress: (role: UserRole) => void;
};

function RoleCard({ role, title, subtitle, icon: Icon, delay, onPress }: RoleCardProps) {
  const { colors } = useTheme();
  const translateY = useSharedValue(30);
  const opacity = useSharedValue(0);
  const scaleVal = useSharedValue(1);

  useEffect(() => {
    translateY.value = withDelay(delay, withTiming(0, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }));
    opacity.value = withDelay(delay, withTiming(1, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }));
  }, []);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scaleVal.value }],
  }));

  const handlePressIn = useCallback(() => {
    scaleVal.value = withSpring(0.97, { damping: 15, stiffness: 250 });
  }, [scaleVal]);

  const handlePressOut = useCallback(() => {
    scaleVal.value = withSpring(1, { damping: 12, stiffness: 200 });
  }, [scaleVal]);

  return (
    <Animated.View style={cardStyle}>
      <Pressable
        onPress={() => onPress(role)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: pressed ? `${colors.accent}08` : colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={[styles.iconWrap, { backgroundColor: `${colors.accent}12` }]}>
          <Icon size={scale(24)} color={colors.accent} />
        </View>
        <Text style={[fonts.display, styles.cardTitle, { color: colors.text }]}>
          {title}
        </Text>
        <Text style={[fonts.body, styles.cardSubtitle, { color: colors.mutedText }]}>
          {subtitle}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function RoleSelectionScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const setSelectedRole = useAuthStore(state => state.setSelectedRole);

  const onSelectRole = useCallback(
    (role: UserRole) => {
      setSelectedRole(role);
      navigation.navigate('AuthOptions', { role });
    },
    [navigation, setSelectedRole],
  );

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={[styles.accentBar, { backgroundColor: colors.accent }]} />
          <View>
            <Text style={[fonts.display, styles.headerTitle, { color: colors.text }]}>
              Choose your role
            </Text>
            <Text style={[fonts.body, styles.headerSubtitle, { color: colors.mutedText }]}>
              Select how you want to use RVUlibflow
            </Text>
          </View>
        </View>

        <RoleCard
          role="student"
          title="Student"
          subtitle="View visits, borrowed books and profile"
          icon={GraduationCap}
          delay={100}
          onPress={onSelectRole}
        />
        <RoleCard
          role="staff"
          title="Staff"
          subtitle="Manage entry/exit and borrowing records"
          icon={IdCard}
          delay={250}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  accentBar: {
    width: 4,
    height: 36,
    borderRadius: 2,
  },
  headerTitle: {
    fontSize: fontSize.xxl,
    letterSpacing: -0.5,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: fontSize.md,
    letterSpacing: 0.2,
    marginTop: 2,
  },
  card: {
    borderRadius: radius.lg,
    padding: spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    gap: spacing.sm,
  },
  iconWrap: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  cardTitle: {
    fontSize: fontSize.xl,
    letterSpacing: -0.3,
    fontWeight: '700',
  },
  cardSubtitle: {
    fontSize: fontSize.sm,
    letterSpacing: 0.1,
  },
});
