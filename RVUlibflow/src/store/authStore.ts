import { create } from 'zustand';
// import * as SecureStore from 'expo-secure-store'; // Removed after Expo removal
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  registerStudent,
  registerStaff,
  login as apiLogin,
} from '../services/api';

const SESSION_KEY = '@rvulibflow_session';
const ONBOARDED_KEY = '@rvulibflow_onboarded';
const TOKEN_KEY = '@rvulibflow_token';
const REFRESH_TOKEN_KEY = '@rvulibflow_refresh_token';

interface SessionData {
  isAuthenticated: boolean;
  userName: string;
  userEmail: string;
  selectedRole: 'student' | 'staff' | null;
  token: string | null;
  refreshToken: string | null;
}

interface AuthState {
  isAuthenticated: boolean;
  userName: string;
  userEmail: string;
  selectedRole: 'student' | 'staff' | null;
  token: string | null;
  refreshToken: string | null;
  onboardingComplete: boolean;
  setSelectedRole: (role: 'student' | 'staff') => void;
  register: (
    role: 'student' | 'staff',
    data: {
      name: string;
      email: string;
      password: string;
      usn?: string;
      branch?: string;
      semester?: string;
      section?: string;
    },
  ) => Promise<void>;
  login: (role: string, name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  completeOnboarding: () => void;
  initAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  userName: '',
  userEmail: '',
  selectedRole: null,
  token: null,
  refreshToken: null,
  onboardingComplete: false,

  initAuth: async () => {
    try {
      const [sessionData, onboarded, token, refreshToken] = await Promise.all([
        AsyncStorage.getItem(SESSION_KEY),
        AsyncStorage.getItem(ONBOARDED_KEY),
        AsyncStorage.getItem(TOKEN_KEY),
        AsyncStorage.getItem(REFRESH_TOKEN_KEY),
      ]);
      const onboardingComplete = onboarded === 'true';
      if (sessionData) {
        const session: SessionData = JSON.parse(sessionData);
        set({
          isAuthenticated: session.isAuthenticated,
          userName: session.userName,
          userEmail: session.userEmail,
          selectedRole: session.selectedRole,
          token: token ?? session.token,
          refreshToken: refreshToken ?? session.refreshToken,
        });
      }
      set({ onboardingComplete });
    } catch {
      set({ onboardingComplete: true });
    }
  },

  completeOnboarding: async () => {
    await AsyncStorage.setItem(ONBOARDED_KEY, 'true');
    set({ onboardingComplete: true });
  },

  setSelectedRole: (role) => set({ selectedRole: role }),

  register: async (role, data) => {
    if (role === 'student') {
      await registerStudent({
        name: data.name,
        email: data.email,
        password: data.password!,
        usn: data.usn!,
        branch: data.branch!,
        semester: data.semester!,
        section: data.section!,
      });
    } else {
      await registerStaff({
        name: data.name,
        email: data.email,
        password: data.password!,
      });
    }
  },

  login: async (role, name, email, password) => {
    const response = await apiLogin(role, email, password);
    if (!response.success) {
      throw new Error(response.message || 'Login failed');
    }
    const session: SessionData = {
      isAuthenticated: true,
      userName: name,
      userEmail: email,
      selectedRole: role as 'student' | 'staff',
      token: response.data?.accessToken ?? '',
      refreshToken: response.data?.refreshToken ?? '',
    };
    await Promise.all([
      AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session)),
      AsyncStorage.setItem(TOKEN_KEY, response.data?.accessToken ?? ''),
      AsyncStorage.setItem(REFRESH_TOKEN_KEY, response.data?.refreshToken ?? ''),
    ]);
    set({
      isAuthenticated: true,
      userName: name,
      userEmail: email,
      selectedRole: role as 'student' | 'staff',
      token: response.data?.accessToken ?? '',
      refreshToken: response.data?.refreshToken ?? '',
    });
  },

  logout: async () => {
    await Promise.all([
      AsyncStorage.removeItem(SESSION_KEY),
      AsyncStorage.removeItem(TOKEN_KEY),
      AsyncStorage.removeItem(REFRESH_TOKEN_KEY),
    ]);
    set({
      isAuthenticated: false,
      userName: '',
      userEmail: '',
      selectedRole: null,
      token: null,
      refreshToken: null,
    });
  },
}));
