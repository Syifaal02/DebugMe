import { create } from 'zustand';
import { authService } from '@/services/authService';
import type { UserProfile } from '@/types/user';

type Status = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  status: Status;
  user: UserProfile | null;
  error: string | null;
  init: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (username: string, email: string, password: string) => Promise<boolean>;
  signInAsGuest: () => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

async function run(set: (p: Partial<AuthState>) => void, fn: () => Promise<UserProfile>) {
  set({ error: null });
  try {
    const user = await fn();
    set({ user, status: 'authenticated' });
    return true;
  } catch (e) {
    set({ error: e instanceof Error ? e.message : 'Terjadi kesalahan' });
    return false;
  }
}

export const useAuthStore = create<AuthState>()((set) => ({
  status: 'loading',
  user: null,
  error: null,
  init: async () => {
    const user = await authService.getCurrentUser();
    set({ user, status: user ? 'authenticated' : 'unauthenticated' });
  },
  signIn: (email, password) => run(set, () => authService.signIn(email, password)),
  signUp: (username, email, password) => run(set, () => authService.signUp(username, email, password)),
  signInAsGuest: () => run(set, () => authService.signInAsGuest()),
  resetPassword: async (email) => {
    set({ error: null });
    try {
      await authService.resetPassword(email);
      return true;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Terjadi kesalahan' });
      return false;
    }
  },
  signOut: async () => {
    await authService.signOut();
    set({ user: null, status: 'unauthenticated' });
  },
  clearError: () => set({ error: null }),
}));
