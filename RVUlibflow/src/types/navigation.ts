export type UserRole = 'student' | 'staff';

export type AuthStackParamList = {
  RoleSelection: undefined;
  AuthOptions: { role: UserRole };
  Login: { role?: UserRole } | undefined;
  Register: { role: UserRole };
  ForgotPassword: undefined;
};

export type StudentTabParamList = {
  StudentDashboard: undefined;
  StudentLogs: undefined;
  StudentBooks: undefined;
  StudentCatalogue: undefined;
  StudentProfile: undefined;
};

export type StaffTabParamList = {
  StaffDashboard: undefined;
  EntryManagement: undefined;
  BookManagement: undefined;
  StudentLookup: undefined;
  OverdueReport: undefined;
};
