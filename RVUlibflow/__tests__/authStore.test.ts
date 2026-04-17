import { useAuthStore } from '../src/store/authStore';

describe('Auth Store', () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
  });

  it('should have initial state', () => {
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isAuthReady).toBe(false);
    expect(state.role).toBeNull();
  });

  it('should update selected role', () => {
    const { setSelectedRole } = useAuthStore.getState();
    setSelectedRole('student');
    const state = useAuthStore.getState();
    expect(state.selectedRole).toBe('student');
  });

  it('should update session from storage', () => {
    const { setSessionFromStorage } = useAuthStore.getState();
    setSessionFromStorage({
      isAuthenticated: true,
      role: 'staff',
      selectedRole: 'staff',
      userName: 'Test User',
      email: 'test@rvu.edu.in',
      token: 'test_token',
    });
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.role).toBe('staff');
    expect(state.userName).toBe('Test User');
  });

  it('should clear session on logout', async () => {
    useAuthStore.setState({
      isAuthenticated: true,
      role: 'student',
      userName: 'Test User',
    });
    const { logout } = useAuthStore.getState();
    await logout();
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.role).toBeNull();
    expect(state.userName).toBe('');
  });
});