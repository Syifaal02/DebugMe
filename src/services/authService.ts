/**
 * Auth Controller & Session Manager (PIC: Backend 1).
 * Mode local: akun disimpan di perangkat (tanpa server) agar UI bisa dikembangkan dulu.
 * Mode remote: Supabase Auth (email + password, Siswa Tamu = anonymous sign-in).
 */
import { DATA_MODE } from '@/lib/config';
import { getJSON, setJSON, storage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types/user';

const LOCAL_USER_KEY = 'debugme.localUser';

function validateEmail(email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Format email tidak valid.');
}

function validatePassword(password: string) {
  if (password.length < 6) throw new Error('Kata sandi minimal 6 karakter.');
}

async function loadProfile(userId: string, isGuest: boolean, email: string | null): Promise<UserProfile> {
  const { data } = await supabase
    .from('pengguna')
    .select('id_pengguna, nama_pengguna, email, avatar_url, tanggal_dibuat')
    .eq('id_pengguna', userId)
    .maybeSingle();
  return {
    id: userId,
    username: data?.nama_pengguna ?? (isGuest ? 'Siswa Tamu' : (email?.split('@')[0] ?? 'Siswa')),
    email: data?.email ?? email,
    avatarUrl: data?.avatar_url ?? null,
    isGuest,
    createdAt: data?.tanggal_dibuat ?? new Date().toISOString(),
  };
}

const local = {
  async getCurrentUser() {
    return getJSON<UserProfile>(LOCAL_USER_KEY);
  },
  async signIn(email: string, password: string) {
    validateEmail(email);
    validatePassword(password);
    const user: UserProfile = {
      id: 'local-' + email,
      username: email.split('@')[0],
      email,
      avatarUrl: null,
      isGuest: false,
      createdAt: new Date().toISOString(),
    };
    setJSON(LOCAL_USER_KEY, user);
    return user;
  },
  async signUp(username: string, email: string, password: string) {
    if (!username.trim()) throw new Error('Nama pengguna wajib diisi.');
    const user = await local.signIn(email, password);
    const named = { ...user, username };
    setJSON(LOCAL_USER_KEY, named);
    return named;
  },
  async signInAsGuest() {
    const user: UserProfile = {
      id: 'local-guest',
      username: 'Siswa Tamu',
      email: null,
      avatarUrl: null,
      isGuest: true,
      createdAt: new Date().toISOString(),
    };
    setJSON(LOCAL_USER_KEY, user);
    return user;
  },
  async resetPassword(email: string) {
    validateEmail(email);
  },
  async signOut() {
    storage.remove(LOCAL_USER_KEY);
  },
};

const remote = {
  async getCurrentUser() {
    const { data } = await supabase.auth.getSession();
    const u = data.session?.user;
    if (!u) return null;
    return loadProfile(u.id, Boolean(u.is_anonymous), u.email ?? null);
  },
  async signIn(email: string, password: string) {
    validateEmail(email);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error('Email atau kata sandi salah.');
    return loadProfile(data.user.id, false, data.user.email ?? null);
  },
  async signUp(username: string, email: string, password: string) {
    validateEmail(email);
    validatePassword(password);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nama_pengguna: username } }, // dipakai trigger handle_new_user
    });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Registrasi gagal. Coba lagi.');
    return loadProfile(data.user.id, false, email);
  },
  async signInAsGuest() {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.user) throw new Error('Gagal masuk sebagai tamu.');
    return loadProfile(data.user.id, true, null);
  },
  async resetPassword(email: string) {
    validateEmail(email);
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw new Error(error.message);
  },
  async signOut() {
    await supabase.auth.signOut();
  },
};

export const authService = DATA_MODE === 'remote' ? remote : local;
