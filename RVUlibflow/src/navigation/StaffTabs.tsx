import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Grid, LogIn, Library, Users, AlertCircle } from 'lucide-react-native';

import { useTheme } from '../context/ThemeContext';
import type { StaffTabParamList } from '../types/navigation';

const Tab = createBottomTabNavigator<StaffTabParamList>();

const staffIconByRoute: Record<keyof StaffTabParamList, React.ElementType> = {
  StaffDashboard: Grid,
  EntryManagement: LogIn,
  BookManagement: Library,
  StudentLookup: Users,
  OverdueReport: AlertCircle,
};

export function StaffTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      id="StaffTabs"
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
          const IconComponent = staffIconByRoute[route.name];
          return <IconComponent size={size} color={color} />;
        },
      })}
      initialRouteName="StaffDashboard"
    >
      <Tab.Screen
        name="StaffDashboard"
        getComponent={() => require('../screens/staff/StaffDashboardScreen').StaffDashboardScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="EntryManagement"
        getComponent={() => require('../screens/staff/EntryManagementScreen').EntryManagementScreen}
        options={{ title: 'Entries' }}
      />
      <Tab.Screen
        name="BookManagement"
        getComponent={() => require('../screens/staff/BookManagementScreen').BookManagementScreen}
        options={{ title: 'Books' }}
      />
      <Tab.Screen
        name="StudentLookup"
        getComponent={() => require('../screens/staff/StudentLookupScreen').StudentLookupScreen}
        options={{ title: 'Students' }}
      />
      <Tab.Screen
        name="OverdueReport"
        getComponent={() => require('../screens/staff/OverdueReportScreen').OverdueReportScreen}
        options={{ title: 'Overdue' }}
      />
    </Tab.Navigator>
  );
}
