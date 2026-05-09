import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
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
  extractNameFromEmail,
  isValidUniversityEmail,
} from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const selectedRole = useAuthStore(state => state.selectedRole);
  const login = useAuthStore(state => state.login);
  const role = selectedRole ?? 'student';

  const handleLogin = async () => {
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setError('University email is required');
      return;
    }
    if (!isValidUniversityEmail(normalized, UNIVERSITY_EMAIL_DOMAIN)) {
      setError(
        `Use a valid university email ending with ${UNIVERSITY_EMAIL_DOMAIN}`,
      );
      return;
    }
    if (!password.trim()) {
      setError('Password is required');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    const finalName = extractNameFromEmail(normalized);
    setError('');
    setLoading(true);
    try {
      await login(role, finalName, normalized, password.trim());
    } catch {
      // Error is handled by the login function
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <Text variant="headlineMedium" style={styles.title}>
          RVUlibflow
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Library attendance and borrowing tracker
        </Text>

        <InputField
          label="University Email"
          value={email}
          onChangeText={value => {
            setEmail(value);
            if (error) {
              setError('');
            }
          }}
          placeholder={`name${UNIVERSITY_EMAIL_DOMAIN}`}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          error={Boolean(error)}
          glass={true}
        />
        <InputField
          label="Password"
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
          error={Boolean(error)}
          glass={true}
        />
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Text variant="bodyMedium" style={styles.roleText}>
          Logging in as: {role === 'staff' ? 'Staff' : 'Student'}
        </Text>

        <CustomButton
          label={loading ? 'Logging in...' : 'Continue'}
          onPress={handleLogin}
          style={styles.button}
          disabled={loading}
          loading={loading}
        />
        <Text
          style={styles.forgotText}
          onPress={() => navigation.navigate('ForgotPassword')}
        >
          Forgot password?
        </Text>
        <Text

          style={styles.linkText}
          onPress={() => navigation.navigate('Register', { role: role })}
        >
          Don't have an account? Register
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
    marginTop: 40,
    padding: spacing.lg,
    backgroundColor: '#F8F9FA', // Light gray background for depth
  },
  title: {
    color: appColors.text,
    fontWeight: '700',
  },
  subtitle: {
    color: appColors.mutedText,
    marginBottom: spacing.sm,
  },
  roleText: {
    color: appColors.text,
    fontWeight: '600',
  },
  errorText: {
    color: appColors.danger,
    marginTop: -4,
    fontSize: 12,
  },
  forgotText: {
    color: appColors.text,
    textDecorationLine: 'underline',
    marginTop: 4,
  },
  linkText: {
    color: appColors.primary,
    textDecorationLine: 'underline',
    textAlign: 'center',
    marginTop: 8,
  },
  button: {
    marginVertical: spacing.lg,
    backgroundColor: appColors.accent,
  },
});
