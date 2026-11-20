import { supabase } from '../lib/supabase';

export const contentService = {
  async getLevels() {
    const { data, error } = await supabase
      .from('tingkatan_level')
      .select('*')
      .order('urutan_level', { ascending: true });

    if (error) throw error;
    return data;
  },

  async getMaterials(levelId: number | string) {
    const { data, error } = await supabase
      .from('materi_microlearning')
      .select('*')
      .eq('id_level', Number(levelId))
      .order('urutan_materi', { ascending: true });

    if (error) throw error;
    return data;
  },

  async getChallenges(levelId: number | string) {
    const { data, error } = await supabase
      .from('tantangan_soal')
      .select('id_soal, id_level, tipe_soal, urutan_soal, konten')
      .eq('id_level', Number(levelId))
      .order('urutan_soal', { ascending: true });

    if (error) throw error;
    return data;
  }
};