import React, { useEffect } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { Snackbar } from 'react-native-paper';

import { CustomButton } from '../../components/CustomButton';
import { InputField } from '../../components/InputField';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing } from '../../constants/theme';
import { UNIVERSITY_EMAIL_DOMAIN } from '../../constants/auth';
import { isValidUniversityEmail } from '../../utils/validation';

function AnimBlock({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const opacity = useSharedValue(0);
  const ty = useSharedValue(20);
  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }));
    ty.value = withDelay(delay, withTiming(0, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }));
  }, []);
  const s = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: ty.value }] }));
  return <Animated.View style={s}>{children}</Animated.View>;
}

export function ForgotPasswordScreen() {
  const { colors } = useTheme();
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
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <View style={styles.container}>
          <AnimBlock delay={0}>
            <View style={styles.brand}>
              <View style={[styles.accent, { backgroundColor: colors.accent }]} />
              <View>
                <Text style={[fonts.display, styles.title, { color: colors.text }]}>
                  Forgot Password
                </Text>
                <Text style={[fonts.body, styles.subtitle, { color: colors.mutedText }]}>
                  Enter your email to receive a reset link
                </Text>
              </View>
            </View>
          </AnimBlock>

          <View style={styles.form}>
            <AnimBlock delay={120}>
              <InputField
                label="University Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={Boolean(error)}
                glass
              />
            </AnimBlock>

            {error ? (
              <AnimBlock delay={180}>
                <Text style={[fonts.bodyMedium, styles.errorText, { color: colors.danger }]}>{error}</Text>
              </AnimBlock>
            ) : null}

            <AnimBlock delay={240}>
              <CustomButton label="Send reset link" onPress={onSubmit} mode="primary" style={styles.button} />
            </AnimBlock>
          </View>
        </View>
      </KeyboardAvoidingView>
      <Snackbar visible={Boolean(success)} onDismiss={() => setSuccess('')} duration={2500}>
        {success}
      </Snackbar>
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
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  accent: {
    width: 4,
    height: 36,
    borderRadius: 2,
  },
  title: {
    fontSize: fontSize.xxl,
    letterSpacing: -0.5,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: fontSize.sm,
    letterSpacing: 0.2,
    marginTop: 2,
  },
  form: {
    gap: spacing.md,
  },
  errorText: {
    fontSize: fontSize.sm,
  },
  button: {
    marginTop: spacing.sm,
  },
});
