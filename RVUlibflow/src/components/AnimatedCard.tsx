import React from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { appColors } from '../theme';

type AnimatedCardProps = {
  children: React.ReactNode;
  onPress?: () => void;
  style?: object;
  glass?: boolean;
};

export function AnimatedCard({
  children,
  onPress,
  style,
  glass = false,
}: AnimatedCardProps) {
  const scale = React.useRef(new Animated.Value(1)).current;

  return (
    <Animated.View
      style={[
        styles.container,
        glass && styles.glass,
        style,
        { transform: [{ scale }] },
      ]}
      accessible={true}
      accessibilityRole={onPress ? 'button' : 'summary'}
      accessibilityLabel="Interactive card"
    >
      <Pressable
        onPress={onPress}
        onPressIn={() =>
          Animated.spring(scale, {
            toValue: 0.98,
            useNativeDriver: true,
          }).start()
        }
        onPressOut={() =>
          Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()
        }
        accessible={true}
        accessibilityRole="button"
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  glass: {
    backgroundColor: appColors.glass,
    borderWidth: 1,
    borderColor: appColors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
});
