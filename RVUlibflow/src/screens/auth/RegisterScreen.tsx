import React, { useState } from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { Text } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { CustomButton } from '../../components/CustomButton';
import { InputField } from '../../components/InputField';
import { ScreenContainer } from '../../components/ScreenContainer';
import { UNIVERSITY_EMAIL_DOMAIN } from '../../constants/auth';
import { spacing } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';
import { appColors } from '../../theme';
import type { AuthStackParamList } from '../../types/navigation';

import {
  isValidUniversityEmail,
  isValidPassword,
  isValidUSN,
  extractNameFromEmail,
} from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation, route }: Props) {
  const { role } = route.params;
  const [form, setForm] = useState({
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
  const register = useAuthStore(state => state.register);

  const handleChange = (field: string) => (value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleRegister = async () => {
    const {
      name, email, password, confirmPassword, usn,
      branch, semester, section,
    } = form;

    // Email validation
    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    if (!isValidUniversityEmail(email.trim(), UNIVERSITY_EMAIL_DOMAIN)) {
      setError(`Use a valid university email ending with ${UNIVERSITY_EMAIL_DOMAIN}`);
      return;
    }

    // Password validation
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

    // Name validation
    if (role !== 'student' && !name.trim()) {
      setError('Name is required');
      return;
    }

    // USN validation (for students)
    if (role === 'student') {
      if (!usn.trim()) {
        setError('USN is required');
        return;
      }
      if (!isValidUSN(usn.trim())) {
        setError('USN format invalid (e.g. 1RUA24BCA0091)');
        return;
      }
      if (!branch.trim()) {
        setError('Branch is required');
        return;
      }
      if (!semester.trim()) {
        setError('Semester is required');
        return;
      }
      const semNum = parseInt(semester, 10);
      if (isNaN(semNum) || semNum < 1 || semNum > 8) {
        setError('Semester must be between 1 and 8');
        return;
      }
      if (!section.trim()) {
        setError('Section is required');
        return;
      }
    }

    // Role-specific validation
    if (role !== 'student') {
      // No additional validation required for staff
    }

    setError('');

    setLoading(true);
    try {
      const registerData: any = {
        name: role === 'student' ? extractNameFromEmail(email.trim().toLowerCase()) : name.trim(),
        email: email.trim().toLowerCase(),
        password: password,
      };

      if (role === 'student') {
        registerData.usn = usn.trim();
        registerData.branch = branch.trim();
        registerData.semester = parseInt(semester.trim(), 10);
        registerData.section = section.trim();
      }

      await register(role, registerData);
      navigation.replace('Login');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text variant="headlineMedium" style={styles.title}>
          Create {role === 'staff' ? 'Staff' : 'Student'} Account
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Register for RVUlibflow
        </Text>

        {role !== 'student' && (
          <InputField
            label="Full Name"
            value={form.name}
            onChangeText={handleChange('name')}
            placeholder="Enter your full name"
            autoCapitalize="words"
            glass
          />
        )}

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

        {role === 'student' && (
          <>
            <InputField
              label="USN"
              value={form.usn}
              onChangeText={handleChange('usn')}
              placeholder="e.g. 1RUA24BCA0091"
              autoCapitalize="characters"
              autoCorrect={false}
              glass
            />

            <InputField
              label="Branch"
              value={form.branch}
              onChangeText={handleChange('branch')}
              placeholder="e.g. CSE, ECE"
              autoCapitalize="characters"
              glass
            />

            <InputField
              label="Semester"
              value={form.semester}
              onChangeText={handleChange('semester')}
              placeholder="1-8"
              keyboardType="numeric"
              glass
            />

            <InputField
              label="Section"
              value={form.section}
              onChangeText={handleChange('section')}
              placeholder="e.g. A, B, C"
              autoCapitalize="characters"
              glass
            />
          </>
        )}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <CustomButton
          label={loading ? 'Creating Account...' : 'Create Account'}
          onPress={handleRegister}
          style={styles.button}
          disabled={loading}
          loading={loading}
        />

        <Text
          style={styles.linkText}
          onPress={() => navigation.navigate('Login')}
        >
          Already have an account? Login
        </Text>
    </ScrollView>
  </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    gap: spacing.md,
    marginTop: 20,
    padding: spacing.lg,
    backgroundColor: '#F8F9FA',
  },
  title: {
    color: appColors.text,
    fontWeight: '700',
  },
  subtitle: {
    color: appColors.mutedText,
    marginBottom: spacing.sm,
  },
  errorText: {
    color: appColors.danger,
    marginTop: -4,
    fontSize: 12,
  },
  button: {
    marginVertical: spacing.lg,
    backgroundColor: appColors.accent,
  },
  linkText: {
    color: appColors.primary,
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
});
