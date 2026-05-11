import React, { useState, useEffect } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { CustomButton } from '../../components/CustomButton';
import { InputField } from '../../components/InputField';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing } from '../../constants/theme';
import { UNIVERSITY_EMAIL_DOMAIN } from '../../constants/auth';
import { useAuthStore } from '../../store/authStore';
import type { AuthStackParamList } from '../../types/navigation';
import { extractNameFromEmail, isValidUniversityEmail } from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

function AnimatedBlock({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(24);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );
    translateY.value = withDelay(
      delay,
      withTiming(0, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}

export function LoginScreen({ navigation }: Props) {
  const { colors, isDark } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const selectedRole = useAuthStore(state => state.selectedRole);
  const login = useAuthStore(state => state.login);
  const role = selectedRole ?? 'student';

  const handleLogin = async () => {
    const normalized = email.trim().toLowerCase();
    if (!normalized) { setError('University email is required'); return; }
    if (!isValidUniversityEmail(normalized, UNIVERSITY_EMAIL_DOMAIN)) {
      setError(`Use a valid university email ending with ${UNIVERSITY_EMAIL_DOMAIN}`);
      return;
    }
    if (!password.trim()) { setError('Password is required'); return; }
    if (password.trim().length < 6) { setError('Password must be at least 6 characters'); return; }
    const finalName = extractNameFromEmail(normalized);
    setError('');
    setLoading(true);
    try {
      await login(role, finalName, normalized, password.trim());
    } catch {
      // handled by store
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <View style={styles.container}>
          <AnimatedBlock delay={0}>
            <View style={styles.brandWrap}>
              <View style={[styles.brandAccent, { backgroundColor: colors.accent }]} />
              <View>
                <Text style={[fonts.display, styles.brandName, { color: colors.text }]}>
                  RVUlibflow
                </Text>
                <Text style={[fonts.body, styles.brandTagline, { color: colors.mutedText }]}>
                  Library attendance and borrowing tracker
                </Text>
              </View>
            </View>
          </AnimatedBlock>

          <View style={styles.form}>
            <AnimatedBlock delay={120}>
              <InputField
                label="University Email"
                value={email}
                onChangeText={v => { setEmail(v); if (error) setError(''); }}
                placeholder={`name${UNIVERSITY_EMAIL_DOMAIN}`}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={Boolean(error)}
                glass
              />
            </AnimatedBlock>

            <AnimatedBlock delay={200}>
              <InputField
                label="Password"
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
                error={Boolean(error)}
                glass
              />
            </AnimatedBlock>

            {error ? (
              <AnimatedBlock delay={240}>
                <Text style={[fonts.bodyMedium, styles.errorText, { color: colors.danger }]}>
                  {error}
                </Text>
              </AnimatedBlock>
            ) : null}

            <AnimatedBlock delay={280}>
              <Text style={[fonts.caption, styles.roleHint, { color: colors.mutedText }]}>
                Logging in as: {role === 'staff' ? 'Staff' : 'Student'}
              </Text>
            </AnimatedBlock>

            <AnimatedBlock delay={340}>
              <CustomButton
                label={loading ? 'Logging in...' : 'Continue'}
                onPress={handleLogin}
                style={styles.button}
                disabled={loading}
                loading={loading}
                mode="primary"
              />
            </AnimatedBlock>

            <AnimatedBlock delay={400}>
              <View style={styles.links}>
                <Text
                  style={[fonts.bodyMedium, styles.link, { color: colors.mutedText }]}
                  onPress={() => navigation.navigate('ForgotPassword')}
                >
                  Forgot password?
                </Text>
                <Text
                  style={[fonts.bodyMedium, styles.link, { color: colors.accent }]}
                  onPress={() => navigation.navigate('Register', { role })}
                >
                  Don't have an account?{' '}
                  <Text style={{ textDecorationLine: 'underline' }}>Register</Text>
                </Text>
              </View>
            </AnimatedBlock>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xxl,
    paddingVertical: spacing.xxxl,
  },
  brandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  brandAccent: {
    width: 4,
    height: 40,
    borderRadius: 2,
  },
  brandName: {
    fontSize: fontSize.xxxl,
    letterSpacing: -0.8,
    fontWeight: '700',
  },
  brandTagline: {
    fontSize: fontSize.sm,
    letterSpacing: 0.3,
    marginTop: 2,
  },
  form: {
    gap: spacing.md,
  },
  errorText: {
    fontSize: fontSize.sm,
  },
  roleHint: {
    fontSize: fontSize.xs,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  button: {
    marginTop: spacing.sm,
  },
  links: {
    gap: spacing.md,
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  link: {
    fontSize: fontSize.sm,
    textDecorationLine: 'underline',
  },
});
