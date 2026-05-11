import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { type NativeStackScreenProps } from '@react-navigation/native-stack';

import { CustomButton } from '../../components/CustomButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useTheme } from '../../context/ThemeContext';
import { fonts, fontSize } from '../../constants/typography';
import { spacing } from '../../constants/theme';
import type { AuthStackParamList } from '../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'AuthOptions'>;

function FadeSlide({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }));
    translateY.value = withDelay(delay, withTiming(0, { duration: 500, easing: Easing.bezier(0.16, 1, 0.3, 1) }));
  }, []);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: translateY.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

export function AuthOptionsScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const { role } = route.params;

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <FadeSlide delay={0}>
          <View style={styles.brand}>
            <View style={[styles.accent, { backgroundColor: colors.accent }]} />
            <View>
              <Text style={[fonts.display, styles.title, { color: colors.text }]}>
                {role === 'staff' ? 'Staff' : 'Student'} Access
              </Text>
              <Text style={[fonts.body, styles.subtitle, { color: colors.mutedText }]}>
                Choose how you want to proceed
              </Text>
            </View>
          </View>
        </FadeSlide>

        <View style={styles.actions}>
          <FadeSlide delay={120}>
            <CustomButton
              label="Login"
              onPress={() => navigation.navigate('Login', { role })}
              mode="primary"
            />
          </FadeSlide>
          <FadeSlide delay={240}>
            <CustomButton
              label="Create a New Account"
              onPress={() => navigation.navigate('Register', { role })}
              mode="outline"
            />
          </FadeSlide>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xxxl,
    paddingVertical: spacing.xxxl,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  accent: {
    width: 4,
    height: 36,
    borderRadius: 2,
  },
  title: {
    fontSize: fontSize.xxl,
    letterSpacing: -0.5,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: fontSize.md,
    letterSpacing: 0.2,
    marginTop: 2,
  },
  actions: {
    gap: spacing.md,
  },
});
