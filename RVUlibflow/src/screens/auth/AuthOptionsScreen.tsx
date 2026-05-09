import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { CustomButton } from '../../components/CustomButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { spacing } from '../../constants/theme';
import { appColors } from '../../theme';
import type { AuthStackParamList } from '../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'AuthOptions'>;

export function AuthOptionsScreen({ navigation, route }: Props) {
  const { role } = route.params;

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <Text variant="headlineMedium" style={styles.title}>
          {role === 'staff' ? 'Staff' : 'Student'} Access
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Choose how you want to proceed
        </Text>

        <CustomButton
          label="Login"
          onPress={() => navigation.navigate('Login', { role })}
          style={styles.button}
        />
        <CustomButton
          label="Create a New Account"
          onPress={() => navigation.navigate('Register', { role })}
          mode="outlined"
          style={styles.button}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
    marginTop: 40,
    padding: spacing.lg,
    backgroundColor: '#F8F9FA',
  },
  title: {
    color: appColors.text,
    fontWeight: '700',
  },
  subtitle: {
    color: appColors.mutedText,
    marginBottom: spacing.lg,
  },
  button: {
    marginVertical: spacing.sm,
  },
});
