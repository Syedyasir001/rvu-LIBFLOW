import React, { useCallback } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

import { useTheme } from '../context/ThemeContext';
import { radius, borderWidth } from '../constants/theme';

type AnimatedCardProps = {
  children: React.ReactNode;
  onPress?: () => void;
  style?: object;
  glass?: boolean;
  disabled?: boolean;
};

export function AnimatedCard({
  children,
  onPress,
  style,
  glass = false,
  disabled = false,
}: AnimatedCardProps) {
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

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: glass
            ? isDark
              ? 'rgba(42,36,32,0.7)'
              : 'rgba(255,255,255,0.5)'
            : colors.surface,
          borderColor: glass ? 'rgba(255,255,255,0.15)' : colors.border,
          borderWidth: borderWidth.thin,
        },
        animatedStyle,
        style,
      ]}
      accessible={true}
      accessibilityRole={onPress ? 'button' : 'summary'}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={styles.pressable}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  pressable: {
    padding: 16,
  },
});
