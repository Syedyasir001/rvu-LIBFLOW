import React, { useCallback } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { useTheme } from '../context/ThemeContext';
import { fonts, fontSize } from '../constants/typography';
import { radius, borderWidth } from '../constants/theme';
import { scale } from '../utils/responsive';

type CustomButtonProps = {
  label: string;
  onPress: () => void;
  mode?: 'primary' | 'outline' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: object;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
};

export function CustomButton({
  label,
  onPress,
  mode = 'primary',
  disabled = false,
  loading = false,
  style,
  size = 'md',
  fullWidth = true,
}: CustomButtonProps) {
  const scale = useSharedValue(1);
  const { colors, isDark } = useTheme();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.97, { damping: 15, stiffness: 250 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });
  }, [scale]);

  const isPrimary = mode === 'primary';
  const isOutline = mode === 'outline';

  const bgColor = isPrimary
    ? colors.accent
    : 'transparent';
  const textColor = isPrimary
    ? colors.surface
    : isOutline
      ? colors.accent
      : colors.mutedText;
  const borderColor = isOutline ? colors.accent : 'transparent';

  const sizeStyles = size === 'sm' ? styles.sm : size === 'lg' ? styles.lg : styles.md;

  return (
    <Animated.View style={[animatedStyle, fullWidth && styles.fullWidth, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={({ pressed }) => [
          styles.button,
          sizeStyles,
          fullWidth && styles.fullWidth,
          {
            backgroundColor: pressed && isOutline ? `${colors.accent}15` : bgColor,
            borderColor: borderColor,
            borderWidth: isOutline ? borderWidth.default : 0,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: disabled || loading }}
      >
        {loading ? (
          <ActivityIndicator
            size="small"
            color={isPrimary ? colors.surface : colors.accent}
          />
        ) : (
          <Text
            style={[
              fonts.bodyMedium,
              styles.label,
              { color: textColor },
              size === 'sm' ? styles.labelSm : size === 'lg' ? styles.labelLg : styles.labelMd,
            ]}
          >
            {label}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  button: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  sm: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  md: {
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  lg: {
    paddingVertical: 18,
    paddingHorizontal: 32,
  },
  label: {
    textAlign: 'center',
  },
  labelSm: {
    fontSize: fontSize.sm,
  },
  labelMd: {
    fontSize: fontSize.md,
  },
  labelLg: {
    fontSize: fontSize.lg,
  },
});
