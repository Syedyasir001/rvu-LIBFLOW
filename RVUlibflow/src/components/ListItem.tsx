import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

import { useTheme } from '../context/ThemeContext';
import { fonts, fontSize } from '../constants/typography';
import { spacing, borderWidth } from '../constants/theme';
import { scale } from '../utils/responsive';

type ListItemProps = {
  title: string;
  leftMeta?: string;
  rightMeta?: string;
  status?: string;
  statusColor?: string;
  index?: number;
};

function ListItemBase({ title, leftMeta, rightMeta, status, statusColor, index = 0 }: ListItemProps) {
  const { colors } = useTheme();
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(20);

  useEffect(() => {
    opacity.value = withDelay(
      index * 60,
      withTiming(1, { duration: 400, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );
    translateX.value = withDelay(
      index * 60,
      withTiming(0, { duration: 400, easing: Easing.bezier(0.16, 1, 0.3, 1) }),
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  const dotColor = statusColor ?? colors.mutedText;

  return (
    <Animated.View style={[styles.item, { borderColor: colors.border }, animatedStyle]}>
      <View style={styles.textBlock}>
        <Text style={[fonts.bodyBold, styles.title, { color: colors.text }]}>
          {title}
        </Text>
        {leftMeta ? (
          <Text style={[fonts.caption, styles.meta, { color: colors.mutedText }]}>
            {leftMeta}
          </Text>
        ) : null}
      </View>
      <View style={styles.right}>
        {rightMeta ? (
          <Text style={[fonts.caption, styles.meta, { color: colors.mutedText }]}>
            {rightMeta}
          </Text>
        ) : null}
        {status ? (
          <View style={styles.statusWrap}>
            <View style={[styles.statusDot, { backgroundColor: dotColor }]} />
            <Text style={[fonts.caption, styles.status, { color: dotColor }]}>
              {status}
            </Text>
          </View>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: borderWidth.thin,
  },
  textBlock: {
    flex: 1,
    gap: spacing.xs,
  },
  right: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSize.md,
  },
  meta: {
    fontSize: fontSize.xs,
  },
  statusWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  status: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export const ListItem = React.memo(ListItemBase);
