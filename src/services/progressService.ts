import { supabase } from '../lib/supabase';

export const progressService = {
  /**
   * 1. MENDAPATKAN PROSES / STATISTIK PENGGUNA
   * Mengambil data total XP, sisa nyawa, dan rekor streak dari database.
   */
  async getUserProgress(userId: string) {
    const { data: pengguna, error: errPengguna } = await supabase
      .from('pengguna')
      .select('sisa_nyawa')
      .eq('id_pengguna', userId)
      .single();

    const { data: gamifikasi, error: errGamifikasi } = await supabase
      .from('gamifikasi_pengguna')
      .select('total_xp, streak_aktif_harian, rekor_streak_harian')
      .eq('id_pengguna', userId)
      .single();

    if (errPengguna || errGamifikasi) {
      throw errPengguna || errGamifikasi;
    }

    useProgressStore.getState().hydrateFromServer({
      totalXp: g?.total_xp ?? 0,
      dailyXp: g?.xp_hari_ini ?? 0,
      currentStreak: g?.streak_saat_ini ?? 0,
      bestStreak: g?.rekor_streak_terbaik ?? 0,
      lastActiveDate: g?.tanggal_aktif_terakhir ?? null,
      streakDate: g?.tanggal_streak_terakhir ?? null,
      levels,
      achievements: (ach ?? [])
        .map((a) => (a.lencana_pencapaian as unknown as { kode_lencana: string } | null)?.kode_lencana)
        .filter((x): x is string => Boolean(x)),
    });

    return {
      sisaNyawa: pengguna?.sisa_nyawa ?? 5,
      totalXp: gamifikasi?.total_xp ?? 0,
      streakAktif: gamifikasi?.streak_aktif_harian ?? 0,
      rekorStreak: gamifikasi?.rekor_streak_harian ?? 0,
    };
  },

  /**
   * 2. MENYIMPAN PROGRES JAWABAN SOAL
   * Mencatat bahwa siswa telah berhasil menyelesaikan sebuah tantangan/soal tertentu.
   */
  async saveChallengeProgress(userId: string, levelId: string, soalId: string) {
    const { data, error } = await supabase
      .from('progres_pengguna')
      .upsert(
        {
          id_pengguna: userId,
          id_level: levelId,
          id_soal: soalId,
          status_selesai: true,
          waktu_selesai: new Date().toISOString(),
        },
        { onConflict: 'id_pengguna, id_soal' }
      );

    if (error) throw error;
    return data;
  },

  /**
   * 3. MENAMBAH XP PENGGUNA
   * Memperbarui akumulasi poin XP saat siswa berhasil menjawab tantangan.
   */
  async addXp(userId: string, tambahanXp: number) {
    // Ambil XP saat ini terlebih dahulu
    const { data: current, error: fetchError } = await supabase
      .from('gamifikasi_pengguna')
      .select('total_xp')
      .eq('id_pengguna', userId)
      .single();

    if (fetchError) throw fetchError;

    const xpBaru = (current?.total_xp ?? 0) + tambahanXp;

    const { data, error } = await supabase
      .from('gamifikasi_pengguna')
      .update({ total_xp: xpBaru })
      .eq('id_pengguna', userId);

    if (error) throw error;
    return data;
  }
};