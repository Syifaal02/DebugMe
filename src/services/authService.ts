/**
 * Auth Controller & Session Manager (PIC: Backend 1).
 * Mode local: akun disimpan di perangkat (tanpa server) agar UI bisa dikembangkan dulu.
 * Mode remote: Supabase Auth (email + password). Isi app hanya untuk akun yang terdaftar & login.
 */
import { DATA_MODE } from '@/lib/config';
import { getJSON, setJSON, storage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types/user';
import * as Linking from 'expo-linking';

const LOCAL_USER_KEY = 'debugme.localUser';
const LOCAL_ACCOUNTS_KEY = 'debugme.localAccounts';
const AVATAR_BUCKET = 'avatar';

type LocalAccount = UserProfile & { passwordHash: string };

export type ProfileUpdates = {
  fullName?: string;
  username?: string;
  school?: string;
  status?: string;
  hobby?: string;
};

/** Hash sederhana untuk mode local (development saja — mode remote memakai Supabase Auth). */
function hashPassword(password: string) {
  let h = 5381;
  for (let i = 0; i < password.length; i++) h = ((h << 5) + h + password.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Foto dari image picker (`base64` diminta agar bisa disimpan/diunggah di semua platform). */
export type AvatarImage = { uri: string; mimeType?: string | null; base64?: string | null };

/** Hasil daftar: langsung masuk, atau harus konfirmasi email dulu (Supabase "Confirm email" aktif). */
export type SignUpResult =
  | { status: 'signed-in'; user: UserProfile }
  | { status: 'confirmation-required' };

const localAccounts = () => getJSON<Record<string, LocalAccount>>(LOCAL_ACCOUNTS_KEY) ?? {};

function toProfile({ passwordHash: _, ...user }: LocalAccount): UserProfile {
  return user;
}

function validateEmail(email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Format email tidak valid.');
}

function validatePassword(password: string) {
  if (password.length < 6) throw new Error('Kata sandi minimal 6 karakter.');
}

function validateUsername(raw: string): string {
  const clean = raw.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(clean)) {
    throw new Error('Username harus 3–20 karakter (huruf kecil, angka, atau underscore _).');
  }
  return clean;
}

async function loadProfile(userId: string, email: string | null): Promise<UserProfile> {
  const { data } = await supabase
    .from('pengguna')
    .select(
      'id_pengguna, nama_pengguna, nama_lengkap, email, avatar_url, tanggal_dibuat, asal_sekolah, status_pengguna, hobi',
    )
    .eq('id_pengguna', userId)
    .maybeSingle();

  return {
    id: userId,
    username: data?.nama_pengguna ?? email?.split('@')[0] ?? 'Siswa',
    fullName: data?.nama_lengkap ?? '',
    email: data?.email ?? email ?? '',
    avatarUrl: data?.avatar_url ?? null,
    createdAt: data?.tanggal_dibuat ?? new Date().toISOString(),
    school: data?.asal_sekolah ?? 'SMK RPL',
    status: data?.status_pengguna ?? 'Siswa SMK RPL • Pemula Percabangan',
    hobby: data?.hobi ?? '',
  };
}

const local = {
  async getCurrentUser() {
    const user = getJSON<UserProfile>(LOCAL_USER_KEY);
    if (!user?.email || !localAccounts()[user.email.toLowerCase()]) return null;
    return user;
  },
  async signIn(email: string, password: string) {
    validateEmail(email);
    const account = localAccounts()[email.toLowerCase()];
    if (!account) throw new Error('Akun belum terdaftar. Silakan daftar dulu.');
    if (account.passwordHash !== hashPassword(password)) throw new Error('Email atau kata sandi salah.');
    const user = toProfile(account);
    setJSON(LOCAL_USER_KEY, user);
    return user;
  },
  async signUp(username: string, email: string, password: string) {
    if (!username.trim()) throw new Error('Nama pengguna wajib diisi.');
    validateEmail(email);
    validatePassword(password);
    const accounts = localAccounts();
    const key = email.toLowerCase();
    if (accounts[key]) throw new Error('Email sudah terdaftar. Silakan masuk.');
    const account: LocalAccount = {
      id: 'local-' + key,
      username,
      fullName: '',
      email: key,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
      school: 'SMK RPL',
      status: 'Siswa SMK RPL • Pemula Percabangan',
      hobby: '',
      passwordHash: hashPassword(password),
    };
    setJSON(LOCAL_ACCOUNTS_KEY, { ...accounts, [key]: account });
    const user = toProfile(account);
    setJSON(LOCAL_USER_KEY, user);
    return { status: 'signed-in', user } as SignUpResult;
  },
  async resetPassword(email: string) {
    validateEmail(email);
  },
  async verifyRecoveryOtp(email: string, _token: string) {
    const account = localAccounts()[email.toLowerCase()];
    if (!account) throw new Error('Akun tidak ditemukan.');
  },
  async updatePassword(newPassword: string) {
    validatePassword(newPassword);
  },
  async handleAuthCallback(_url: string) {
    // Tidak diperlukan di mode local
  },
  async verifyEmailOtp(email: string, _token: string) {
    const account = localAccounts()[email.toLowerCase()];
    if (!account) throw new Error('Akun tidak ditemukan.');
    const user = toProfile(account);
    setJSON(LOCAL_USER_KEY, user);
    return user;
  },
  async resendSignUpOtp(_email: string) {
    // Tidak diperlukan di mode local
  },
  async updateAvatar(user: UserProfile, image: AvatarImage) {
    const avatarUrl = image.base64 ? `data:${image.mimeType ?? 'image/jpeg'};base64,${image.base64}` : image.uri;
    const updated = { ...user, avatarUrl };
    const accounts = localAccounts();
    const key = user.email?.toLowerCase();
    if (key && accounts[key]) setJSON(LOCAL_ACCOUNTS_KEY, { ...accounts, [key]: { ...accounts[key], avatarUrl } });
    setJSON(LOCAL_USER_KEY, updated);
    return updated;
  },
  async updateProfile(currentUser: UserProfile, updates: ProfileUpdates): Promise<UserProfile> {
    const cleanUsername = validateUsername(updates.username ?? currentUser.username);
    const updated: UserProfile = {
      ...currentUser,
      username: cleanUsername,
      fullName: (updates.fullName ?? currentUser.fullName ?? '').trim(),
      school: (updates.school ?? currentUser.school ?? '').trim() || 'SMK RPL',
      status: (updates.status ?? currentUser.status ?? '').trim() || 'Siswa SMK RPL • Pemula Percabangan',
      hobby: (updates.hobby ?? currentUser.hobby ?? '').trim(),
    };
    const accounts = localAccounts();
    const key = currentUser.email?.toLowerCase();
    if (key && accounts[key]) {
      setJSON(LOCAL_ACCOUNTS_KEY, { ...accounts, [key]: { ...accounts[key], ...updated } });
    }
    setJSON(LOCAL_USER_KEY, updated);
    return updated;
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
    if (u.is_anonymous) {
      await supabase.auth.signOut();
      return null;
    }
    return loadProfile(u.id, u.email ?? null);
  },
  async signIn(email: string, password: string) {
    validateEmail(email);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error('Email atau kata sandi salah.');
    return loadProfile(data.user.id, data.user.email ?? null);
  },
  async signUp(username: string, email: string, password: string) {
    validateEmail(email);
    validatePassword(password);
    const redirectUrl = Linking.createURL('callback');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: { nama_pengguna: username },
      },
    });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Registrasi gagal. Coba lagi.');
    // Supabase tidak memberi error untuk email yang sudah terverifikasi, tapi identities-nya kosong
    if (data.user.identities?.length === 0) throw new Error('Email sudah terdaftar. Silakan masuk.');
    if (!data.session) return { status: 'confirmation-required' } as SignUpResult;
    return { status: 'signed-in', user: await loadProfile(data.user.id, email) } as SignUpResult;
  },
  async resetPassword(email: string) {
    validateEmail(email);
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw new Error(error.message);
  },
  async verifyRecoveryOtp(email: string, token: string) {
    validateEmail(email);
    const cleanToken = token.trim();
    if (cleanToken.length < 6) throw new Error('Masukkan kode verifikasi 6 digit.');

    const { error } = await supabase.auth.verifyOtp({
      email,
      token: cleanToken,
      type: 'recovery',
    });
    if (error) throw new Error('Kode verifikasi salah atau sudah kedaluwarsa.');
  },
  async updatePassword(newPassword: string) {
    validatePassword(newPassword);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
  },
  async handleAuthCallback(url: string) {
    const { queryParams } = Linking.parse(url);
    const code = typeof queryParams?.code === 'string' ? queryParams.code : null;
    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) throw new Error(error.message);
      return;
    }

    const hash = url.split('#')[1];
    if (hash) {
      const params = new URLSearchParams(hash);
      const access_token = params.get('access_token');
      const refresh_token = params.get('refresh_token');
      if (access_token && refresh_token) {
        const { error } = await supabase.auth.setSession({ access_token, refresh_token });
        if (error) throw new Error(error.message);
      }
    }
  },
  async verifyEmailOtp(email: string, token: string) {
    validateEmail(email);
    const cleanToken = token.trim();
    if (cleanToken.length < 6) throw new Error('Masukkan kode verifikasi 6 digit.');

    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: cleanToken,
      type: 'signup',
    });
    if (error) throw new Error('Kode verifikasi salah atau sudah kedaluwarsa.');
    if (!data.user) throw new Error('Verifikasi gagal. Coba lagi.');
    return loadProfile(data.user.id, data.user.email ?? email);
  },
  async resendSignUpOtp(email: string) {
    validateEmail(email);
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
    });
    if (error) throw new Error(error.message);
  },
  /** Unggah foto ke Storage `avatar/<id user>/avatar.<ext>` lalu simpan URL publiknya di tabel pengguna. */
  async updateAvatar(user: UserProfile, image: AvatarImage) {
    const contentType = image.mimeType ?? 'image/jpeg';
    const path = `${user.id}/avatar.${contentType.split('/')[1] ?? 'jpg'}`;
    const body = image.base64
      ? Uint8Array.from(atob(image.base64), (c) => c.charCodeAt(0))
      : await (await fetch(image.uri)).arrayBuffer();
    const { error } = await supabase.storage
      .from(AVATAR_BUCKET)
      .upload(path, body, { contentType, upsert: true });
    if (error) throw new Error('Gagal mengunggah foto: ' + error.message);
    const { publicUrl } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path).data;
    const avatarUrl = `${publicUrl}?v=${Date.now()}`;
    const { error: e2 } = await supabase.from('pengguna').update({ avatar_url: avatarUrl }).eq('id_pengguna', user.id);
    if (e2) throw new Error('Gagal menyimpan foto profil.');
    return { ...user, avatarUrl };
  },
  async updateProfile(currentUser: UserProfile, updates: ProfileUpdates): Promise<UserProfile> {
    const cleanUsername = validateUsername(updates.username ?? currentUser.username);
    const cleanFullName = (updates.fullName ?? currentUser.fullName ?? '').trim();
    const cleanSchool = (updates.school ?? currentUser.school ?? '').trim() || 'SMK RPL';
    const cleanStatus =
      (updates.status ?? currentUser.status ?? '').trim() || 'Siswa SMK RPL • Pemula Percabangan';
    const cleanHobby = (updates.hobby ?? currentUser.hobby ?? '').trim();

    // Simpan ke tabel public.pengguna (menggunakan kolom nama_pengguna yang sudah ada)
    const { error: dbError } = await supabase
      .from('pengguna')
      .update({
        nama_pengguna: cleanUsername,
        nama_lengkap: cleanFullName || null,
        asal_sekolah: cleanSchool,
        status_pengguna: cleanStatus,
        hobi: cleanHobby || null,
      })
      .eq('id_pengguna', currentUser.id);

    if (dbError) {
      if (dbError.code === '23505') {
        throw new Error('Username sudah dipakai pengguna lain, coba yang lain.');
      }
      throw new Error(dbError.message);
    }

    // Sinkronkan juga ke user_metadata Supabase Auth
    await supabase.auth.updateUser({
      data: {
        nama_pengguna: cleanUsername,
        full_name: cleanFullName,
        school: cleanSchool,
        status: cleanStatus,
        hobby: cleanHobby,
      },
    });

    return {
      ...currentUser,
      username: cleanUsername,
      fullName: cleanFullName,
      school: cleanSchool,
      status: cleanStatus,
      hobby: cleanHobby,
    };
  },
  async signOut() {
    await supabase.auth.signOut();
  },
};

export const authService = DATA_MODE === 'remote' ? remote : local;