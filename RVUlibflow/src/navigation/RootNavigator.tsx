import React, { useState, useCallback } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AppSplash } from '../components/AppSplash';
import { useTheme } from '../context/ThemeContext';
import { useAuthStore } from '../store/authStore';
import { useLibraryStore } from '../store/libraryStore';
import { AuthStack } from './AuthStack';
import { StaffTabs } from './StaffTabs';
import { StudentTabs } from './StudentTabs';

type AppStackParamList = {
  StudentApp: undefined;
  StaffApp: undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

function AuthenticatedNavigator() {
  const { colors, isDark } = useTheme();
  const selectedRole = useAuthStore(state => state.selectedRole);

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: colors.background,
      primary: colors.accent,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <NavigationContainer theme={navigationTheme}>
        <Stack.Navigator
          id="RootStack"
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            animationDuration: 300,
          }}
        >
          {selectedRole === 'staff' ? (
            <Stack.Screen name="StaffApp" component={StaffTabs} />
          ) : (
            <Stack.Screen name="StudentApp" component={StudentTabs} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

function UnauthenticatedNavigator() {
  const { colors, isDark } = useTheme();

  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: colors.background,
      primary: colors.accent,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <NavigationContainer theme={navigationTheme}>
        <AuthStack />
      </NavigationContainer>
    </>
  );
}

export function RootNavigator() {
  const [showSplash, setShowSplash] = useState(true);
  const hydrate = useLibraryStore(state => state.hydrate);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);

  React.useEffect(() => {
    if (isAuthenticated) {
      hydrate();
    }
  }, [isAuthenticated, hydrate]);

  const onSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (showSplash) {
    return <AppSplash onFinish={onSplashFinish} duration={1800} />;
  }

  return isAuthenticated ? <AuthenticatedNavigator /> : <UnauthenticatedNavigator />;
}