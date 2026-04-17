import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AppSplash } from '../components/AppSplash';
import { useAuthStore } from '../store/authStore';
import { useLibraryStore } from '../store/libraryStore';
import { appColors } from '../theme';
import { AuthStack } from './AuthStack';
import { StaffTabs } from './StaffTabs';
import { StudentTabs } from './StudentTabs';

type AppStackParamList = {
  StudentApp: undefined;
  StaffApp: undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: appColors.background,
    primary: appColors.accent, // Using accent color for primary in navigation
    card: appColors.surface,
    text: appColors.text,
    border: appColors.border,
  },
};

export function RootNavigator() {
  const isAuthReady = useAuthStore(state => state.isAuthReady);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const role = useAuthStore(state => state.role);
  const rehydrateSession = useAuthStore(state => state.rehydrateSession);
  const hydrate = useLibraryStore(state => state.hydrate);
  const markOverdues = useLibraryStore(state => state.markOverdues);
  const [showSplash, setShowSplash] = React.useState(true);

  React.useEffect(() => {
    rehydrateSession();
    const timer = setTimeout(() => setShowSplash(false), 1500);
    return () => clearTimeout(timer);
  }, [rehydrateSession]);

  React.useEffect(() => {
    hydrate();
  }, [hydrate]);

  React.useEffect(() => {
    markOverdues();
  }, [markOverdues, isAuthenticated]);

  if (showSplash || !isAuthReady) {
    return <AppSplash />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {!isAuthenticated ? (
        <AuthStack />
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {role === 'staff' ? (
            <Stack.Screen name="StaffApp" component={StaffTabs} />
          ) : (
            <Stack.Screen name="StudentApp" component={StudentTabs} />
          )}
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
