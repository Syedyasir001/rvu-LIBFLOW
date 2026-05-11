import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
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
import {
  extractNameFromEmail,
  isValidPassword,
  isValidUniversityEmail,
  isValidUSN,
} from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  usn: string;
  branch: string;
  semester: string;
  section: string;
};

function AnimBlock({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const opacity = useSharedValue(0);
  const ty = useSharedValue(16);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: 400, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );
    ty.value = withDelay(
      delay,
      withTiming(0, { duration: 400, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );
  }, [delay, opacity, ty]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: ty.value }],
  }));

  return <Animated.View style={style}>{children}</Animated.View>;
}

export function RegisterScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const { role } = route.params;
  const register = useAuthStore((state) => state.register);

  const [form, setForm] = useState<RegisterForm>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    usn: '',
    branch: '',
    semester: '',
    section: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (field: keyof RegisterForm) => (value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleRegister = async () => {
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const password = form.password;
    const confirmPassword = form.confirmPassword;

    if (!email) {
      setError('University email is required');
      return;
    }

    if (!isValidUniversityEmail(email, UNIVERSITY_EMAIL_DOMAIN)) {
      setError(`Use a valid university email ending with ${UNIVERSITY_EMAIL_DOMAIN}`);
      return;
    }

    if (!password) {
      setError('Password is required');
      return;
    }

    if (!isValidPassword(password)) {
      setError('Password must be at least 8 characters with uppercase, lowercase, and numbers');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!name) {
      setError('Name is required');
      return;
    }

    if (role === 'student') {
      if (!isValidUSN(form.usn)) {
        setError('USN is required and must follow the official format');
        return;
      }
      if (!form.branch.trim()) {
        setError('Branch is required');
        return;
      }
      const semester = Number.parseInt(form.semester.trim(), 10);
      if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
        setError('Semester must be a number between 1 and 8');
        return;
      }
      if (!form.section.trim()) {
        setError('Section is required');
        return;
      }
    }

    setError('');
    setLoading(true);

    try {
      const registerData: {
        name: string;
        email: string;
        password: string;
        usn?: string;
        branch?: string;
        semester?: string;
        section?: string;
      } = {
        name: name || extractNameFromEmail(email),
        email,
        password,
      };

      if (role === 'student') {
        registerData.usn = form.usn.trim();
        registerData.branch = form.branch.trim();
        registerData.semester = form.semester.trim();
        registerData.section = form.section.trim();
      }

      await register(role, registerData);
      navigation.replace('Login');
    } catch (err: any) {
      const message = String(err?.message || 'Registration failed');
      setError(message.includes('phone') ? 'This account could not be created. Please try again.' : message);
    } finally {
      setLoading(false);
    }
  };

  let delayCounter = 0;
  const nextDelay = () => {
    delayCounter += 80;
    return delayCounter;
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <AnimBlock delay={0}>
            <View style={styles.brand}>
              <View style={[styles.accent, { backgroundColor: colors.accent }]} />
              <Text style={[fonts.display, styles.title, { color: colors.text }]}>
                Create {role === 'staff' ? 'Staff' : 'Student'} Account
              </Text>
            </View>
          </AnimBlock>

          <View style={styles.form}>
            <AnimBlock delay={nextDelay()}>
              <InputField
                label="Full Name"
                value={form.name}
                onChangeText={handleChange('name')}
                placeholder="Enter your full name"
                autoCapitalize="words"
                glass
              />
            </AnimBlock>

            <AnimBlock delay={nextDelay()}>
              <InputField
                label="University Email"
                value={form.email}
                onChangeText={handleChange('email')}
                placeholder={`name${UNIVERSITY_EMAIL_DOMAIN}`}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                glass
              />
            </AnimBlock>

            <AnimBlock delay={nextDelay()}>
              <InputField
                label="Password"
                value={form.password}
                onChangeText={handleChange('password')}
                placeholder="Min 8 chars, uppercase, lowercase, numbers"
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
                glass
              />
            </AnimBlock>

            <AnimBlock delay={nextDelay()}>
              <InputField
                label="Confirm Password"
                value={form.confirmPassword}
                onChangeText={handleChange('confirmPassword')}
                placeholder="Re-enter your password"
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
                glass
              />
            </AnimBlock>

            {role === 'student' ? (
              <>
                <AnimBlock delay={nextDelay()}>
                  <InputField
                    label="USN"
                    value={form.usn}
                    onChangeText={handleChange('usn')}
                    placeholder="1RUA24BCA0091"
                    autoCapitalize="characters"
                    autoCorrect={false}
                    glass
                  />
                </AnimBlock>

                <AnimBlock delay={nextDelay()}>
                  <InputField
                    label="Branch"
                    value={form.branch}
                    onChangeText={handleChange('branch')}
                    placeholder="Computer Science"
                    autoCapitalize="words"
                    glass
                  />
                </AnimBlock>

                <AnimBlock delay={nextDelay()}>
                  <InputField
                    label="Semester"
                    value={form.semester}
                    onChangeText={handleChange('semester')}
                    placeholder="1 - 8"
                    keyboardType="number-pad"
                    glass
                  />
                </AnimBlock>

                <AnimBlock delay={nextDelay()}>
                  <InputField
                    label="Section"
                    value={form.section}
                    onChangeText={handleChange('section')}
                    placeholder="A"
                    autoCapitalize="characters"
                    glass
                  />
                </AnimBlock>
              </>
            ) : null}

            {error ? (
              <AnimBlock delay={nextDelay()}>
                <Text style={[fonts.bodyMedium, styles.errorText, { color: colors.danger }]}>
                  {error}
                </Text>
              </AnimBlock>
            ) : null}

            <AnimBlock delay={nextDelay()}>
              <CustomButton
                label={loading ? 'Creating Account...' : 'Create Account'}
                onPress={handleRegister}
                disabled={loading}
                loading={loading}
                mode="primary"
                style={styles.submitBtn}
              />
            </AnimBlock>

            <AnimBlock delay={nextDelay()}>
              <Text
                style={[fonts.bodyMedium, styles.link, { color: colors.accent }]}
                onPress={() => navigation.navigate('Login')}
              >
                Already have an account? <Text style={{ textDecorationLine: 'underline' }}>Login</Text>
              </Text>
            </AnimBlock>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    gap: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  accent: {
    width: 4,
    height: 32,
    borderRadius: 2,
  },
  title: {
    fontSize: fontSize.xxl,
    letterSpacing: -0.5,
    fontWeight: '700',
  },
  form: {
    gap: spacing.sm,
  },
  errorText: {
    fontSize: fontSize.sm,
  },
  submitBtn: {
    marginTop: spacing.sm,
  },
  link: {
    fontSize: fontSize.sm,
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
});
