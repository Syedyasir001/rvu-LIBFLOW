import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Grid, LogIn, Library, Users, AlertCircle } from 'lucide-react-native';

import { appColors } from '../theme';
import type { StaffTabParamList } from '../types/navigation';

const Tab = createBottomTabNavigator<StaffTabParamList>();

const staffIconByRoute: Record<keyof StaffTabParamList, React.ElementType> = {
  StaffDashboard: Grid,
  EntryManagement: LogIn,
  BookManagement: Library,
  StudentLookup: Users,
  OverdueReport: AlertCircle,
};

const staffScreenOptions = ({ route }: { route: { name: keyof StaffTabParamList } }) => ({
  headerShown: false,
  tabBarActiveTintColor: appColors.primary,
  tabBarInactiveTintColor: appColors.mutedText,
  tabBarStyle: { backgroundColor: appColors.surface, borderTopColor: appColors.border },
  lazy: true,
  tabBarIcon: ({ color, size }: { color: string; size: number }) => {
    const IconComponent = staffIconByRoute[route.name];
    return <IconComponent size={size} color={color} />;
  },
});

export function StaffTabs() {
  return (
    <Tab.Navigator id="StaffTabs" screenOptions={staffScreenOptions} initialRouteName="StaffDashboard">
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
