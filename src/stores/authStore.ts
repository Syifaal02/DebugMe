import { create } from 'zustand';
import { authService, type AvatarImage } from '@/services/authService';
import type { UserProfile } from '@/types/user';

type Status = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  status: Status;
  user: UserProfile | null;
  error: string | null;
  /** Info non-error, mis. "cek email untuk verifikasi". */
  notice: string | null;
  /** Menyimpan email yang baru didaftarkan & sedang menunggu input kode OTP 6 digit. */
  pendingEmail: string | null;
  init: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (username: string, email: string, password: string) => Promise<boolean>;
  verifyEmailOtp: (email: string, token: string) => Promise<boolean>;
  resendSignUpOtp: (email: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  updateAvatar: (image: AvatarImage) => Promise<boolean>;
  updateProfile: (updates: {
    fullName?: string;
    username?: string;
    school?: string;
    status?: string;
    hobby?: string;
  }) => Promise<boolean>;
  signOut: () => Promise<void>;
  /** Kembali dari layar kode verifikasi ke formulir daftar (mis. email salah ketik). */
  cancelPendingSignup: () => void;
  clearError: () => void;
}

async function run(set: (p: Partial<AuthState>) => void, fn: () => Promise<UserProfile>) {
  set({ error: null, notice: null });
  try {
    const user = await fn();
    set({ user, status: 'authenticated', pendingEmail: null });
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
  pendingEmail: null,
  init: async () => {
    try {
      const user = await authService.getCurrentUser();
      set({ user, status: user ? 'authenticated' : 'unauthenticated' });
    } catch (e) {
      set({ user: null, status: 'unauthenticated', error: e instanceof Error ? e.message : 'Gagal memuat sesi akun.' });
    }
  },
  signIn: (email, password) => run(set, () => authService.signIn(email, password)),
  signUp: async (username, email, password) => {
    set({ error: null, notice: null });
    try {
      const result = await authService.signUp(username, email, password);
      if (result.status === 'confirmation-required') {
        set({
          pendingEmail: email.trim().toLowerCase(),
          notice: 'Kode verifikasi 6 digit telah dikirim ke email kamu.',
        });
        return false;
      }
      set({ user: result.user, status: 'authenticated', pendingEmail: null });
      return true;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Terjadi kesalahan' });
      return false;
    }
  },
  verifyEmailOtp: (email, token) => run(set, () => authService.verifyEmailOtp(email, token)),
  resendSignUpOtp: async (email) => {
    set({ error: null, notice: null });
    try {
      await authService.resendSignUpOtp(email);
      set({ notice: 'Kode verifikasi baru telah dikirim ulang ke email kamu.' });
      return true;
    } catch (e) {
      set({ error: e instanceof Error ? e.message : 'Gagal mengirim ulang kode.' });
      return false;
    }
  },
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
  updateProfile: (updates) =>
    run(set, async () => {
      const user = get().user;
      if (!user) throw new Error('Silakan masuk dulu.');
      return authService.updateProfile(user, updates);
    }),
  signOut: async () => {
    await authService.signOut();
    set({ user: null, status: 'unauthenticated', error: null, notice: null, pendingEmail: null });
  },
  cancelPendingSignup: () => set({ pendingEmail: null, error: null, notice: null }),
  clearError: () => set({ error: null, notice: null }),
}));