import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';

import { useTheme } from '../context/ThemeContext';
import { radius } from '../constants/theme';
import { scale } from '../utils/responsive';

type SkeletonVariant = 'text' | 'card' | 'circle' | 'rect';

type SkeletonProps = {
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number;
  style?: object;
};

function SkeletonBase({ variant = 'text', width, height, style }: SkeletonProps) {
  const { colors, isDark } = useTheme();
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.7, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    return () => cancelAnimation(opacity);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const dims = getVariantDims(variant);

  return (
    <Animated.View
      style={[
        skeletonStyles.base,
        {
          backgroundColor: isDark ? colors.primaryLight : colors.border,
          width: width ?? dims.width,
          height: height ?? dims.height,
          borderRadius: variant === 'circle' ? 9999 : radius.sm,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

function getVariantDims(variant: SkeletonVariant) {
  switch (variant) {
    case 'text':
      return { width: '100%' as const, height: scale(14) };
    case 'card':
      return { width: '100%' as const, height: scale(100) };
    case 'circle':
      return { width: scale(44), height: scale(44) };
    case 'rect':
      return { width: '100%' as const, height: scale(60) };
  }
}

export const Skeleton = React.memo(SkeletonBase);

export function SkeletonCard() {
  return (
    <View style={skeletonStyles.card}>
      <Skeleton variant="text" width="60%" height={18} />
      <View style={{ height: 8 }} />
      <Skeleton variant="text" width="40%" height={14} />
      <View style={{ height: 16 }} />
      <Skeleton variant="rect" height={80} />
    </View>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View style={{ gap: scale(12) }}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={skeletonStyles.listItem}>
          <Skeleton variant="circle" width={40} height={40} />
          <View style={{ flex: 1, gap: 6 }}>
            <Skeleton variant="text" width="70%" height={14} />
            <Skeleton variant="text" width="40%" height={12} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function SkeletonDashboard() {
  return (
    <View style={{ gap: scale(16) }}>
      <Skeleton variant="card" height={120} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Skeleton variant="card" height={140} />
        </View>
        <View style={{ flex: 1 }}>
          <Skeleton variant="card" height={140} />
        </View>
      </View>
      <Skeleton variant="card" height={100} />
    </View>
  );
}

const skeletonStyles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  card: {
    padding: scale(16),
    gap: 4,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },
});