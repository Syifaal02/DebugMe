
/**
 * Auth Controller & Session Manager (PIC: Backend 1).
 * Mode local: akun disimpan di perangkat (tanpa server) agar UI bisa dikembangkan dulu.
 * Mode remote: Supabase Auth (email + password). Isi app hanya untuk akun yang terdaftar & login.
 */
import { DATA_MODE } from '@/lib/config';
import { getJSON, setJSON, storage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types/user';

const LOCAL_USER_KEY = 'debugme.localUser';
const LOCAL_ACCOUNTS_KEY = 'debugme.localAccounts';
const AVATAR_BUCKET = 'avatar';

type LocalAccount = UserProfile & { passwordHash: string };

/** Hash sederhana untuk mode local (development saja — mode remote memakai Supabase Auth). */
function hashPassword(password: string) {
  let h = 5381;
  for (let i = 0; i < password.length; i++) h = ((h << 5) + h + password.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Foto dari image picker (`base64` diminta agar bisa disimpan/diunggah di semua platform). */
export type AvatarImage = { uri: string; mimeType?: string | null; base64?: string | null };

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

async function loadProfile(userId: string, email: string | null): Promise<UserProfile> {
  const { data } = await supabase
    .from('pengguna')
    .select('id_pengguna, nama_pengguna, email, avatar_url, tanggal_dibuat')
    .eq('id_pengguna', userId)
    .maybeSingle();
  return {
    id: userId,
    username: data?.nama_pengguna ?? email?.split('@')[0] ?? 'Siswa',
    email: data?.email ?? email,
    avatarUrl: data?.avatar_url ?? null,
    createdAt: data?.tanggal_dibuat ?? new Date().toISOString(),
  };
}

const local = {
  async getCurrentUser() {
    const user = getJSON<UserProfile>(LOCAL_USER_KEY);
    // sesi lama tanpa akun terdaftar (mis. Siswa Tamu) → harus daftar/masuk lagi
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
      email: key,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(password),
    };
    setJSON(LOCAL_ACCOUNTS_KEY, { ...accounts, [key]: account });
    const user = toProfile(account);
    setJSON(LOCAL_USER_KEY, user);
    return user;
  },
  async resetPassword(email: string) {
    validateEmail(email);
  },
  async updateAvatar(user: UserProfile, image: AvatarImage) {
    // uri dari picker bersifat sementara (blob:/cache) → simpan sebagai data URI
    const avatarUrl = image.base64 ? `data:${image.mimeType ?? 'image/jpeg'};base64,${image.base64}` : image.uri;
    const updated = { ...user, avatarUrl };
    const accounts = localAccounts();
    const key = user.email?.toLowerCase();
    if (key && accounts[key]) setJSON(LOCAL_ACCOUNTS_KEY, { ...accounts, [key]: { ...accounts[key], avatarUrl } });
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
    // sesi Siswa Tamu lama (anonymous) tidak lagi diizinkan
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

import { supabase } from '../lib/supabase';

export const authService = {
  /**
   * 1. REGISTRASI PENGGUNA BARU
   * Mendaftar dengan email dan password. 
   * 'nama_pengguna' dikirim lewat metadata agar ditangkap oleh Trigger SQL kita.
   */
  async register(email: string, kataSandi: string, namaPengguna: string) {

    const { data, error } = await supabase.auth.signUp({
      email,
      password: kataSandi,
      options: {
        data: {
          nama_pengguna: namaPengguna,
        },
      },
    });

    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Registrasi gagal. Coba lagi.');
    // "Confirm email" aktif di Supabase → belum ada sesi sampai email dikonfirmasi
    if (!data.session) throw new Error('Akun dibuat. Cek email untuk konfirmasi, lalu masuk.');
    return loadProfile(data.user.id, email);
  },
  async resetPassword(email: string) {
    validateEmail(email);
    const { error } = await supabase.auth.resetPasswordForEmail(email);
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
    const avatarUrl = `${publicUrl}?v=${Date.now()}`; // hindari cache gambar lama
    const { error: e2 } = await supabase.from('pengguna').update({ avatar_url: avatarUrl }).eq('id_pengguna', user.id);
    if (e2) throw new Error('Gagal menyimpan foto profil.');
    return { ...user, avatarUrl };
  },
  async signOut() {
    await supabase.auth.signOut();
  },
};

    if (error) throw error;
    return data;
  },

  /**
   * 2. LOGIN PENGGUNA TERDAFTAR
   */
  async login(email: string, kataSandi: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: kataSandi,
    });

    if (error) throw error;
    return data;
  },

  /**
   * 3. MASUK SEBAGAI SISWA TAMU (ANONIM)
   * Mengizinkan user mencoba aplikasi tanpa membuat akun.
   */
  async loginAsGuest() {
    const { data, error } = await supabase.auth.signInAnonymously();
    
    if (error) throw error;
    return data;
  },

  /**
   * 4. KELUAR (LOGOUT)
   */
  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
  
  /**
   * 5. MENDAPATKAN SESI SAAT INI
   */
  async getCurrentSession() {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
  }
};