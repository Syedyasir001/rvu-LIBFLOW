import React from 'react';
import type { KeyboardTypeOptions } from 'react-native';
import { TextInput } from 'react-native-paper';
import { StyleSheet, View } from 'react-native';

import { appColors } from '../theme';

type InputFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  error?: boolean;
  secureTextEntry?: boolean;
  glass?: boolean;
  style?: any;
};

export function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize = 'sentences',
  autoCorrect = true,
  error = false,
  secureTextEntry = false,
  glass = false,
  style,
}: InputFieldProps) {
  return (
    <View style={[styles.container, glass && styles.glassContainer, style]}>
      <TextInput
        mode="outlined"
        label={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        error={error}
        secureTextEntry={secureTextEntry}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  glassContainer: {
    backgroundColor: appColors.glass,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: appColors.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  input: {
    // Override Paper's default styling to match our design
    borderColor: appColors.border,
    // Focus state will use accent color via Paper's theming
  },
});
