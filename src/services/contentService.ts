import { supabase } from '../lib/supabase';

export const contentService = {
  /**
   * 1. MENGAMBIL DAFTAR LEVEL (LEARNING PATH)
   * Diurutkan dari level 1 hingga Final Challenge.
   */
  async getLevels() {
    const { data, error } = await supabase
      .from('tingkatan_level')
      .select('*')
      .order('urutan_level', { ascending: true });
    
    if (error) throw error;
    return data;
  },

  /**
   * 2. MENGAMBIL MATERI MICROLEARNING
   * Ditarik berdasarkan ID Level yang sedang dibuka oleh siswa.
   */
  async getMaterials(levelId: string) {
    const { data, error } = await supabase
      .from('materi_microlearning')
      .select('*')
      .eq('id_level', levelId)
      .order('urutan_materi', { ascending: true });
      
    if (error) throw error;
    return data;
  },

  /**
   * 3. MENGAMBIL TANTANGAN SOAL (INTERACTIVE CHALLENGE)
   * PENTING: Kita TIDAK men-select kolom 'kunci_jawaban' maupun 'petunjuk_remedial' 
   * di sini untuk mencegah kebocoran jawaban di sisi klien (frontend).
   * Evaluasi jawaban akan dilakukan secara aman melalui Edge Functions di backend.
   */
  async getChallenges(levelId: string) {
    const { data, error } = await supabase
      .from('tantangan_soal')
      .select('id_soal, id_level, jenis_soal, pertanyaan, opsi_jawaban')
      .eq('id_level', levelId);
      
    if (error) throw error;
    return data;
  }
};