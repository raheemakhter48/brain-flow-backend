import { create } from 'zustand';

type AuthState = {
  token: string | null;
  user: { id: string; email: string; displayName: string } | null;
  login: (token: string, user: AuthState['user']) => void;
  logout: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  token: localStorage.getItem('bf_admin_token'),
  user: (() => { try { return JSON.parse(localStorage.getItem('bf_admin_user') ?? 'null'); } catch { return null; } })(),
  login: (token, user) => {
    localStorage.setItem('bf_admin_token', token);
    localStorage.setItem('bf_admin_user', JSON.stringify(user));
    set({ token, user });
  },
  logout: () => {
    localStorage.removeItem('bf_admin_token');
    localStorage.removeItem('bf_admin_user');
    set({ token: null, user: null });
  },
}));
