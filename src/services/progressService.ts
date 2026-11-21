/**
 * Sinkronisasi progres dengan Supabase (PIC: Backend 1).
 * Mode local: tidak melakukan apa-apa — progres sudah tersimpan oleh store (MMKV).
 * Mode remote: tarik data gamifikasi, heart & progres level dari server setelah login.
 *
 * TODO(Backend 1): antrean progres offline — simpan aksi yang gagal terkirim di MMKV
 * (key `debugme.pendingQueue`) lalu kirim ulang saat koneksi kembali.
 */
import { DATA_MODE } from '@/lib/config';
import { supabase } from '@/lib/supabase';
import { wibTodayKey } from '@/services/gamificationRules';
import { useHeartStore } from '@/stores/heartStore';
import { useProgressStore } from '@/stores/progressStore';
import type { LevelProgress } from '@/types/user';

export const progressService = {
  async pull(userId: string) {
    if (DATA_MODE !== 'remote') return;

    const [{ data: g }, { data: user }, { data: rows }, { data: ach }] = await Promise.all([
      supabase.from('gamifikasi_pengguna').select('*').eq('id_pengguna', userId).maybeSingle(),
      supabase.from('pengguna').select('sisa_nyawa, waktu_nyawa_berkurang').eq('id_pengguna', userId).maybeSingle(),
      supabase.from('progres_pengguna').select('*').eq('id_pengguna', userId),
      supabase.from('pencapaian_pengguna').select('lencana_pencapaian(kode_lencana)').eq('id_pengguna', userId),
    ]);

    if (user) useHeartStore.getState().setHearts(user.sisa_nyawa, user.waktu_nyawa_berkurang);

    const levels: Record<number, LevelProgress> = {};
    for (const r of rows ?? []) {
      levels[r.id_level] = {
        levelId: r.id_level,
        completed: r.status_selesai,
        solvedChallengeIds: r.soal_terjawab ?? [],
        correctCount: r.jumlah_benar ?? 0,
        wrongCount: r.jumlah_salah ?? 0,
        completedAt: r.waktu_selesai,
      };
    }

    const today = wibTodayKey();
    const rawLastActive = g?.tanggal_aktif_terakhir ? String(g.tanggal_aktif_terakhir).slice(0, 10) : null;
    const rawStreakDate = g?.tanggal_streak_terakhir ? String(g.tanggal_streak_terakhir).slice(0, 10) : null;
    const dailyXp = rawLastActive === today ? Number(g?.xp_hari_ini ?? 0) : 0;

    useProgressStore.getState().hydrateFromServer({
      totalXp: Number(g?.total_xp ?? 0),
      dailyXp,
      currentStreak: Number(g?.streak_saat_ini ?? 0),
      bestStreak: Number(g?.rekor_streak_terbaik ?? 0),
      lastActiveDate: rawLastActive,
      streakDate: rawStreakDate,
      levels,
      achievements: (ach ?? [])
        .map((a) => (a.lencana_pencapaian as unknown as { kode_lencana: string } | null)?.kode_lencana)
        .filter((x): x is string => Boolean(x)),
    });
  },

  /** Hapus data lokal saat logout. */
  clearLocal() {
    useProgressStore.getState().reset();
    useHeartStore.getState().reset();
  },
};