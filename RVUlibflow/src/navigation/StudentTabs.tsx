import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Clock, Book, Library, User } from 'lucide-react-native';

import { useTheme } from '../context/ThemeContext';
import { fonts, fontSize } from '../constants/typography';
import { radius } from '../constants/theme';
import type { StudentTabParamList } from '../types/navigation';

const Tab = createBottomTabNavigator<StudentTabParamList>();

const studentIconByRoute: Record<keyof StudentTabParamList, React.ElementType> = {
  StudentDashboard: Home,
  StudentLogs: Clock,
  StudentBooks: Book,
  StudentCatalogue: Library,
  StudentProfile: User,
};

export function StudentTabs() {
  const { colors, isDark } = useTheme();

  return (
    <Tab.Navigator
      id="StudentTabs"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.mutedText,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 85,
          paddingBottom: 20,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: 'System',
          fontWeight: '600',
          fontSize: 11,
          letterSpacing: 0.3,
          marginTop: 2,
        },
        lazy: true,
        tabBarIcon: ({ color, size }: { color: string; size: number }) => {
          const IconComponent = studentIconByRoute[route.name];
          return <IconComponent size={size} color={color} />;
        },
      })}
      initialRouteName="StudentDashboard"
    >
      <Tab.Screen
        name="StudentDashboard"
        getComponent={() => require('../screens/student/StudentDashboardScreen').StudentDashboardScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="StudentLogs"
        getComponent={() => require('../screens/student/EntryExitLogsScreen').EntryExitLogsScreen}
        options={{ title: 'Logs' }}
      />
      <Tab.Screen
        name="StudentBooks"
        getComponent={() => require('../screens/student/BorrowedBooksScreen').BorrowedBooksScreen}
        options={{ title: 'Books' }}
      />
      <Tab.Screen
        name="StudentCatalogue"
        getComponent={() => require('../screens/student/BookCatalogueScreen').BookCatalogueScreen}
        options={{ title: 'Catalogue' }}
      />
      <Tab.Screen
        name="StudentProfile"
        getComponent={() => require('../screens/student/StudentProfileScreen').StudentProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}
