import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ONBOARDED_KEY, SESSION_KEY } from '../constants/storage';
import type { UserRole } from '../types/navigation';

type AuthState = {
  isAuthenticated: boolean;
  isAuthReady: boolean;
  role: UserRole | null;
  selectedRole: UserRole | null;
  userName: string;
  email: string;
  passwordHash: string;
  token: string;
  showOnboarding: boolean;
  login: (role: UserRole, userName: string, email: string, passwordHash: string) => Promise<void>;
  rehydrateSession: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  setSelectedRole: (role: UserRole) => void;
  setSessionFromStorage: (session: Record<string, string | boolean>) => void;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isAuthReady: false,
  role: null,
  selectedRole: null,
  userName: '',
  email: '',
  passwordHash: '',
  token: '',
  showOnboarding: false,
  login: async (role, userName, email, passwordHash) => {
    const token = `token_${Date.now()}`;
    const session = {
      isAuthenticated: true,
      role,
      selectedRole: role,
      userName,
      email,
      token,
    };
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
    set({
      ...session,
      passwordHash,
    });
  },
  rehydrateSession: async () => {
    const [sessionRaw, onboardedRaw] = await Promise.all([
      AsyncStorage.getItem(SESSION_KEY),
      AsyncStorage.getItem(ONBOARDED_KEY),
    ]);
    const showOnboarding = onboardedRaw !== 'true';
    if (sessionRaw) {
      const session = JSON.parse(sessionRaw);
      set({
        isAuthenticated: Boolean(session.isAuthenticated),
        role: session.role ?? null,
        selectedRole: session.selectedRole ?? session.role ?? null,
        userName: session.userName ?? '',
        email: session.email ?? '',
        token: session.token ?? '',
        showOnboarding,
        isAuthReady: true,
      });
      return;
    }
    set({
      isAuthReady: true,
      showOnboarding,
    });
  },
  completeOnboarding: async () => {
    await AsyncStorage.setItem(ONBOARDED_KEY, 'true');
    set({ showOnboarding: false });
  },
  setSelectedRole: (role) =>
    set({
      selectedRole: role,
    }),
  setSessionFromStorage: (session) =>
    set({
      isAuthenticated: Boolean(session.isAuthenticated),
      role: (session.role as UserRole) ?? null,
      selectedRole: (session.selectedRole as UserRole) ?? null,
      userName: String(session.userName ?? ''),
      email: String(session.email ?? ''),
      token: String(session.token ?? ''),
    }),
  logout: async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    set({
      isAuthenticated: false,
      role: null,
      selectedRole: null,
      userName: '',
      email: '',
      passwordHash: '',
      token: '',
    });
  },
}));
