import React, { useEffect, useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
  cancelAnimation,
  runOnJS,
} from 'react-native-reanimated';

import { fonts, fontSize } from '../constants/typography';

type AppSplashProps = {
  onFinish?: () => void;
  duration?: number;
};

export function AppSplash({ onFinish, duration = 1600 }: AppSplashProps) {
  const logoScale = useSharedValue(0.6);
  const logoOpacity = useSharedValue(0);
  const taglineOpacity = useSharedValue(0);
  const taglineTranslateY = useSharedValue(12);
  const barScaleX = useSharedValue(0);

  useEffect(() => {
    logoScale.value = withTiming(1, { duration: 600, easing: Easing.bezier(0.16, 1, 0.3, 1) });
    logoOpacity.value = withTiming(1, { duration: 400 });

    taglineOpacity.value = withDelay(
      400,
      withTiming(1, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );
    taglineTranslateY.value = withDelay(
      400,
      withTiming(0, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );

    barScaleX.value = withDelay(
      700,
      withSpring(1, { damping: 12, stiffness: 80 }),
    );

    if (onFinish) {
      const timeout = setTimeout(() => {
        runOnJS(onFinish)();
      }, duration);
      return () => clearTimeout(timeout);
    }

    return () => {
      cancelAnimation(logoScale);
      cancelAnimation(logoOpacity);
      cancelAnimation(taglineOpacity);
      cancelAnimation(taglineTranslateY);
      cancelAnimation(barScaleX);
    };
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineTranslateY.value }],
  }));

  const barStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: barScaleX.value }],
  }));

  return (
    <View style={[styles.container, { backgroundColor: '#F5F0EB' }]}>
      <Animated.Text style={[styles.logo, logoStyle]}>
        RVUlibflow
      </Animated.Text>
      <Animated.Text style={[styles.tagline, taglineStyle]}>
        Your intelligent library companion
      </Animated.Text>
      <Animated.View style={[styles.loadingBar, barStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  logo: {
    ...fonts.display,
    fontSize: fontSize.display,
    color: '#B8865B',
    letterSpacing: -1,
  },
  tagline: {
    ...fonts.body,
    fontSize: fontSize.md,
    color: '#8B7D75',
    letterSpacing: 0.5,
  },
  loadingBar: {
    position: 'absolute',
    bottom: 120,
    width: 120,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#B8865B',
    opacity: 0.4,
  },
});
