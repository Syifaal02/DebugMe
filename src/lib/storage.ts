/**
 * Local Storage & Cache (MMKV + SecureStore).
 * - MMKV: cache materi offline, antrean progres, state Zustand, sesi Supabase.
 * - SecureStore: menyimpan kunci enkripsi MMKV.
 *
 * MMKV butuh development build (`npm run android:dev`). Di Expo Go modul native
 * ini tidak tersedia, jadi kita fallback ke penyimpanan in-memory supaya UI tetap bisa dicoba.
 */
import * as SecureStore from 'expo-secure-store';
import type { StateStorage } from 'zustand/middleware';

type KV = {
  getString(key: string): string | undefined;
  set(key: string, value: string): void;
  remove(key: string): void;
};

const ENCRYPTION_KEY_NAME = 'debugme.mmkv.key';

function getEncryptionKey(): string | undefined {
  try {
    let key = SecureStore.getItem(ENCRYPTION_KEY_NAME);
    if (!key) {
      key = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
      SecureStore.setItem(ENCRYPTION_KEY_NAME, key);
    }
    return key.slice(0, 16);
  } catch {
    return undefined; // web / Expo Go tanpa SecureStore
  }
}

function createMemoryKV(): KV {
  const map = new Map<string, string>();
  return {
    getString: (k) => map.get(k),
    set: (k, v) => void map.set(k, v),
    remove: (k) => void map.delete(k),
  };
}

function createStorage(): KV {
  try {
    // require agar error modul native bisa ditangkap (Expo Go)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createMMKV } = require('react-native-mmkv') as typeof import('react-native-mmkv');
    const mmkv = createMMKV({ id: 'debugme', encryptionKey: getEncryptionKey() });
    return {
      getString: (k) => mmkv.getString(k),
      set: (k, v) => mmkv.set(k, v),
      remove: (k) => void mmkv.remove(k),
    };
  } catch (e) {
    console.warn('[storage] MMKV tidak tersedia, memakai penyimpanan in-memory.', e);
    return createMemoryKV();
  }
}

export const storage = createStorage();

/** Adapter untuk zustand `persist` middleware. */
export const zustandStorage: StateStorage = {
  getItem: (name) => storage.getString(name) ?? null,
  setItem: (name, value) => storage.set(name, value),
  removeItem: (name) => storage.remove(name),
};

/** Adapter untuk supabase-js auth. */
export const supabaseAuthStorage = {
  getItem: (key: string) => storage.getString(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.remove(key),
};

export function getJSON<T>(key: string): T | null {
  const raw = storage.getString(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function setJSON(key: string, value: unknown) {
  storage.set(key, JSON.stringify(value));
}
