import { supabase } from '@/lib/supabase';

export interface UserProfile {
  id_pengguna: string;
  nama_lengkap: string;
  username: string;
  foto_profil: string | null;
  hobi: string;
  asal_sekolah: string;
  status_pengguna: string;
}

export const profileService = {
  async getProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('pengguna')
      .select('id_pengguna, nama_lengkap, username, foto_profil, hobi, asal_sekolah, status_pengguna')
      .eq('id_pengguna', userId)
      .maybeSingle();

    if (error) throw error;
    return data as UserProfile | null;
  },

  async uploadAvatar(userId: string, localUri: string): Promise<string> {
    const ext = localUri.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `${userId}/avatar_${Date.now()}.${ext}`;

    const response = await fetch(localUri);
    const arrayBuffer = await response.arrayBuffer();

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, arrayBuffer, {
        contentType: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
        upsert: true,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
    return data.publicUrl;
  },

  async updateProfile(userId: string, payload: Partial<Omit<UserProfile, 'id_pengguna'>>) {
    // Validasi format username (huruf kecil, angka, underscore, tanpa spasi)
    if (payload.username !== undefined) {
      const cleanUsername = payload.username.trim().toLowerCase();
      if (cleanUsername && !/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
        throw new Error('Username harus 3–20 karakter (huruf kecil, angka, atau underscore _)');
      }
      payload.username = cleanUsername || undefined;
    }

    const { data, error } = await supabase
      .from('pengguna')
      .update(payload)
      .eq('id_pengguna', userId)
      .select('id_pengguna, nama_lengkap, username, foto_profil, hobi, asal_sekolah, status_pengguna')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error('Username sudah dipakai pengguna lain, coba yang lain.');
      }
      throw error;
    }

    return data as UserProfile;
  },
};