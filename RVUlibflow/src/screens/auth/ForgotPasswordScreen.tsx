import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Snackbar, Text } from 'react-native-paper';

import { CustomButton } from '../../components/CustomButton';
import { InputField } from '../../components/InputField';
import { ScreenContainer } from '../../components/ScreenContainer';
import { UNIVERSITY_EMAIL_DOMAIN } from '../../constants/auth';
import { radius, spacing } from '../../constants/theme';
import { appColors } from '../../theme';
import { isValidUniversityEmail } from '../../utils/validation';

export function ForgotPasswordScreen() {
  const [email, setEmail] = React.useState('');
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState('');

  const onSubmit = () => {
    if (!isValidUniversityEmail(email, UNIVERSITY_EMAIL_DOMAIN)) {
      setError(`Enter a valid ${UNIVERSITY_EMAIL_DOMAIN} email`);
      return;
    }
    setError('');
    setSuccess('If this email is registered, a reset link has been sent.');
  };

  return (
    <ScreenContainer>
      <View style={[styles.card, styles.glassCard]}>
        <Text variant="headlineSmall" style={styles.title}>
          Forgot Password
        </Text>
        <InputField
          label="University Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          error={Boolean(error)}
          glass={true}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <CustomButton
          label="Send reset link"
          onPress={onSubmit}
          style={styles.button}
        />
      </View>
      <Snackbar
        visible={Boolean(success)}
        onDismiss={() => setSuccess('')}
        duration={2500}
      >
        {success}
      </Snackbar>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 60,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  glassCard: {
    backgroundColor: appColors.glass,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: appColors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  title: {
    color: appColors.text,
    fontWeight: '700',
  },
  error: {
    color: appColors.danger,
  },
  button: {
    marginTop: spacing.md,
    backgroundColor: appColors.accent,
  },
});
