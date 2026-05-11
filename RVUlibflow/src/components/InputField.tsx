import React, { useCallback, useRef } from 'react';
import { StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import { useTheme } from '../context/ThemeContext';
import { fonts, fontSize } from '../constants/typography';
import { radius } from '../constants/theme';
import { scale } from '../utils/responsive';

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
  multiline?: boolean;
  glass?: boolean;
  style?: object;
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
  multiline = false,
  glass = false,
  style,
}: InputFieldProps) {
  const { colors, isDark } = useTheme();
  const inputRef = useRef<TextInput>(null);
  const focusAnim = useSharedValue(0);
  const isFocused = useSharedValue(false);

  const handleFocus = useCallback(() => {
    isFocused.value = true;
    focusAnim.value = withTiming(1, { duration: 200, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  }, []);

  const handleBlur = useCallback(() => {
    isFocused.value = false;
    if (!value) {
      focusAnim.value = withTiming(0, { duration: 200, easing: Easing.bezier(0.16, 1, 0.3, 1) });
    }
  }, [value]);

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: error
      ? colors.danger
      : isFocused.value
        ? colors.accent
        : colors.border,
    borderWidth: error ? 1.5 : isFocused.value ? 1.5 : 1,
  }));

  return (
    <View style={[styles.container, style]}>
      <Animated.View
        style={[
          styles.inputWrap,
          {
            backgroundColor: glass
              ? isDark
                ? 'rgba(42,36,32,0.6)'
                : 'rgba(255,255,255,0.5)'
              : colors.surface,
          },
          borderStyle,
          multiline && styles.multilineWrap,
        ]}
      >
        <Text style={[fonts.caption, styles.floatingLabel, { color: error ? colors.danger : colors.mutedText }]}>
          {label}
        </Text>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={`${colors.mutedText}80`}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[
            fonts.body,
            styles.input,
            { color: colors.text },
            multiline && styles.multilineInput,
          ]}
          accessible={true}
          accessibilityLabel={label}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  inputWrap: {
    borderRadius: radius.md,
    paddingHorizontal: scale(14),
    paddingTop: scale(20),
    paddingBottom: scale(10),
  },
  floatingLabel: {
    position: 'absolute',
    top: scale(6),
    left: scale(14),
    fontSize: fontSize.xs,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  input: {
    fontSize: fontSize.md,
    padding: 0,
    margin: 0,
  },
  multilineWrap: {
    minHeight: scale(80),
  },
  multilineInput: {
    minHeight: scale(50),
    textAlignVertical: 'top',
  },
});
