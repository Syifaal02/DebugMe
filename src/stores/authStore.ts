import { create } from 'zustand';

import { authService, type AvatarImage } from '@/services/authService';
import { authService, type SignUpResult } from '@/services/authService';
import type { UserProfile } from '@/types/user';

type Status = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  status: Status;
  user: UserProfile | null;
  error: string | null;
  notice: string | null;
  init: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (username: string, email: string, password: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  updateAvatar: (image: AvatarImage) => Promise<boolean>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

async function run(set: (p: Partial<AuthState>) => void, fn: () => Promise<UserProfile>) {
  set({ error: null, notice: null });
  try {
    const user = await fn();
    set({ user, status: 'authenticated' });
    return true;
  } catch (e) {
    set({ error: e instanceof Error ? e.message : 'Terjadi kesalahan' });
    return false;
  }
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  status: 'loading',
  user: null,
  error: null,
  notice: null,
  init: async () => {
    set({ error: null });
    try {
      const user = await authService.getCurrentUser();
      set({ user, status: user ? 'authenticated' : 'unauthenticated' });
    } catch (e) {
      set({
        user: null,
        status: 'unauthenticated',
        error: e instanceof Error ? e.message : 'Gagal memuat sesi akun.',
      });
    }
  },
  signIn: (email, password) => run(set, () => authService.signIn(email, password)),
  signUp: (username, email, password) => run(set, () => authService.signUp(username, email, password)),
  signUp: async (username, email, password) => {
    set({ error: null, notice: null });
    try {
      const result: SignUpResult = await authService.signUp(username, email, password);
      if (result.status === 'confirmation-required') {
        set({
          user: null,
          status: 'unauthenticated',
          notice: 'Akun berhasil dibuat. Verifikasi alamat email dari tautan yang kami kirim, lalu masuk.',
        });
        return false;
      }
      set({ user: result.user, status: 'authenticated' });
      return true;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Terjadi kesalahan' });
      return false;
    }
  },
  signInAsGuest: () => run(set, () => authService.signInAsGuest()),
  resetPassword: async (email) => {
    set({ error: null, notice: null });
    try {
      await authService.resetPassword(email);
      return true;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Terjadi kesalahan' });
      return false;
    }
  },
  updateAvatar: (image) =>
    run(set, async () => {
      const user = get().user;
      if (!user) throw new Error('Silakan masuk dulu.');
      return authService.updateAvatar(user, image);
    }),
  signOut: async () => {
    await authService.signOut();
    set({ user: null, status: 'unauthenticated', error: null, notice: null });
  },
  clearError: () => set({ error: null, notice: null }),
}));
