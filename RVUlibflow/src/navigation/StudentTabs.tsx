import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Clock, Book, Library, QrCode, User } from 'lucide-react-native';

import { appColors } from '../theme';
import type { StudentTabParamList } from '../types/navigation';

const Tab = createBottomTabNavigator<StudentTabParamList>();

const studentIconByRoute: Record<keyof StudentTabParamList, React.ElementType> = {
  StudentDashboard: Home,
  StudentLogs: Clock,
  StudentBooks: Book,
  StudentCatalogue: Library,
  StudentQR: QrCode,
  StudentProfile: User,
};

const studentScreenOptions = ({ route }: { route: { name: keyof StudentTabParamList } }) => ({
  headerShown: false,
  tabBarActiveTintColor: appColors.primary,
  tabBarInactiveTintColor: appColors.mutedText,
  tabBarStyle: { backgroundColor: appColors.surface, borderTopColor: appColors.border },
  lazy: true,
  tabBarIcon: ({ color, size }: { color: string; size: number }) => {
    const IconComponent = studentIconByRoute[route.name];
    return <IconComponent size={size} color={color} />;
  },
});

export function StudentTabs() {
  return (
    <Tab.Navigator id="StudentTabs" screenOptions={studentScreenOptions} initialRouteName="StudentDashboard">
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
      <Tab.Screen
        name="StudentQR"
        getComponent={() => require('../screens/student/StudentQRScreen').StudentQRScreen}
        options={{ title: 'My QR' }}
      />
    </Tab.Navigator>
  );
}
