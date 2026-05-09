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
    primary: appColors.accent,
    card: appColors.surface,
    text: appColors.text,
    border: appColors.border,
  },
};

export function RootNavigator() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const selectedRole = useAuthStore(state => state.selectedRole);
  const hydrate = useLibraryStore(state => state.hydrate);
  const [showSplash, setShowSplash] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  React.useEffect(() => {
    if (isAuthenticated) {
      hydrate();
    }
  }, [isAuthenticated, hydrate]);

  if (showSplash) {
    return <AppSplash />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {!isAuthenticated ? (
        <AuthStack />
      ) : (
        <Stack.Navigator id="RootStack" screenOptions={{ headerShown: false }}>
          {selectedRole === 'staff' ? (
            <Stack.Screen name="StaffApp" component={StaffTabs} />
          ) : (
            <Stack.Screen name="StudentApp" component={StudentTabs} />
          )}
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
