export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/**
 * local  → konten dari src/content/*.json, jawaban diperiksa di perangkat, data user disimpan lokal.
 *          Dipakai selama development supaya tim bisa jalan tanpa Supabase.
 * remote → konten & progres dari Supabase, jawaban diperiksa oleh Edge Function `check-answer`.
 */
export const DATA_MODE: 'local' | 'remote' =
  process.env.EXPO_PUBLIC_DATA_MODE === 'remote' ? 'remote' : 'local';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
