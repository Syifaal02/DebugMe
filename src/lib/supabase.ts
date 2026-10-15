import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from './config';
import { supabaseAuthStorage } from './storage';

/**
 * Client Supabase (HTTPS + WebSocket, token JWT).
 * Jika .env belum diisi, client dibuat dengan URL dummy supaya import tidak crash;
 * cek `isSupabaseConfigured` sebelum memanggil API.
 */
export const supabase = createClient(
  SUPABASE_URL || 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY || 'placeholder-anon-key',
  {
    auth: {
      storage: supabaseAuthStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

export { isSupabaseConfigured };
