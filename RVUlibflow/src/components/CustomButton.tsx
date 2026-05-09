import React from 'react';
import { Button, TouchableRipple } from 'react-native-paper';
import { StyleSheet } from 'react-native';

import { appColors } from '../theme';

type CustomButtonProps = {
  label: string;
  onPress: () => void;
  mode?: 'text' | 'outlined' | 'contained';
  disabled?: boolean;
  loading?: boolean;
  style?: any;
};

export function CustomButton({
  label,
  onPress,
  mode = 'contained',
  disabled = false,
  loading = false,
  style,
}: CustomButtonProps) {
  const buttonColor = mode === 'contained' ? appColors.accent : undefined;
  const textColor =
    mode === 'contained' ? appColors.background : appColors.text;

  return (
    <TouchableRipple
      onPress={onPress}
      disabled={disabled}
      style={[styles.container, style]}
      rippleColor="rgba(255,255,255,0.3)"
    >
      <Button
        mode={mode}
        onPress={onPress}
        disabled={disabled || loading}
        loading={loading}
        buttonColor={buttonColor}
        textColor={textColor}
        style={styles.marginZero}
      >
        {label}
      </Button>
    </TouchableRipple>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  marginZero: { margin: 0 },
});
