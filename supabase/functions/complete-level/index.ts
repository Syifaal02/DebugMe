// Tandai level selesai, beri bonus XP (sekali), perpanjang streak, cek achievement.
// Body: { levelId: number }  →  { totals, newAchievements: string[], streakBonusXp: number }
import { admin, corsHeaders, getUser, json } from '../_shared/client.ts';
import {
  applyXp,
  DAILY_XP_TARGET,
  DEFAULT_LEVEL_BONUS_XP,
  extendStreak,
  streakChallengeBonus,
  todayKey,
  toTotals,
  type GamRow,
} from '../_shared/rules.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const user = await getUser(req);
    if (!user) return json({ error: 'Unauthorized' }, 401);
    const { levelId } = await req.json();

    const [{ data: level, error: errLvl }, { count: totalSoal }, { data: prog }] = await Promise.all([
      admin.from('tingkatan_level').select('hadiah_xp').eq('id_level', levelId).single(),
      admin.from('tantangan_soal').select('*', { count: 'exact', head: true }).eq('id_level', levelId),
      admin.from('progres_pengguna').select('*').eq('id_pengguna', user.id).eq('id_level', levelId).maybeSingle(),
    ]);
    if (errLvl || !level) return json({ error: 'Level tidak ditemukan' }, 404);

    const solvedCount = prog?.soal_terjawab?.length ?? 0;
    const expectedCount = totalSoal ?? 0;
    if (solvedCount < expectedCount) {
      return json({ error: `Belum semua soal dijawab benar (${solvedCount}/${expectedCount})` }, 400);
    }

    const { data: g0 } = await admin.from('gamifikasi_pengguna').select('*').eq('id_pengguna', user.id).maybeSingle();
    let gam: GamRow = {
      total_xp: Number(g0?.total_xp ?? 0),
      xp_hari_ini: Number(g0?.xp_hari_ini ?? 0),
      streak_saat_ini: Number(g0?.streak_saat_ini ?? 0),
      rekor_streak_terbaik: Number(g0?.rekor_streak_terbaik ?? 0),
      tanggal_aktif_terakhir: g0?.tanggal_aktif_terakhir ?? null,
      tanggal_streak_terakhir: g0?.tanggal_streak_terakhir ?? null,
    };

    if (!prog?.status_selesai) {
      gam = applyXp(gam, level.hadiah_xp ?? DEFAULT_LEVEL_BONUS_XP);
    }
    const prevStreakDate = gam.tanggal_streak_terakhir;
    gam = extendStreak(gam);
    // Tantangan 5 Hari: +200 XP saat streak mencapai 5 hari
    const streakBonusXp = streakChallengeBonus(prevStreakDate, gam);
    if (streakBonusXp) gam = applyXp(gam, streakBonusXp);

    const { error: errGam } = await admin.from('gamifikasi_pengguna').upsert(
      {
        id_pengguna: user.id,
        total_xp: gam.total_xp,
        xp_hari_ini: gam.xp_hari_ini,
        streak_saat_ini: gam.streak_saat_ini,
        rekor_streak_terbaik: gam.rekor_streak_terbaik,
        tanggal_aktif_terakhir: gam.tanggal_aktif_terakhir,
        tanggal_streak_terakhir: gam.tanggal_streak_terakhir,
      },
      { onConflict: 'id_pengguna' },
    );
    if (errGam) {
      console.error('Error upsert gamifikasi_pengguna:', errGam);
      return json({ error: errGam.message }, 500);
    }

    if (!prog?.status_selesai) {
      const { error: errProg } = await admin
        .from('progres_pengguna')
        .update({ status_selesai: true, waktu_selesai: new Date().toISOString() })
        .eq('id_pengguna', user.id)
        .eq('id_level', levelId);
      if (errProg) {
        console.error('Error update progres_pengguna:', errProg);
        return json({ error: errProg.message }, 500);
      }
    }

    const [{ data: all }, { data: owned }, { data: completedRows }] = await Promise.all([
      admin.from('lencana_pencapaian').select('*'),
      admin.from('pencapaian_pengguna').select('id_lencana').eq('id_pengguna', user.id),
      admin
        .from('progres_pengguna')
        .select('id_level, jumlah_salah')
        .eq('id_pengguna', user.id)
        .eq('status_selesai', true),
    ]);

    const doneList = completedRows ?? [];
    const levelsDone = doneList.length;
    const perfectLevelsDone = doneList.filter((r) => (r.jumlah_salah ?? 0) === 0).length;
    const dailyXpToday = String(gam.tanggal_aktif_terakhir ?? '').slice(0, 10) === todayKey() ? gam.xp_hari_ini : 0;

    const ownedIds = new Set((owned ?? []).map((o) => o.id_lencana));
    const earned = (all ?? []).filter((a) => {
      if (ownedIds.has(a.id_lencana)) return false;
      const c = a.syarat_pembukaan;
      if (!c) return false;
      switch (c.type) {
        case 'levels_completed':
          return levelsDone >= c.value;
        case 'level_completed':
          return c.levelId === levelId;
        case 'total_xp':
          return gam.total_xp >= c.value;
        case 'streak_days':
          return gam.streak_saat_ini >= c.value;
        case 'perfect_level':
          return perfectLevelsDone >= c.value;
        case 'daily_xp_target':
          return dailyXpToday >= (c.value ?? DAILY_XP_TARGET);
        default:
          return false;
      }
    });

    if (earned.length) {
      const { error: errAch } = await admin
        .from('pencapaian_pengguna')
        .upsert(
          earned.map((a) => ({ id_pengguna: user.id, id_lencana: a.id_lencana })),
          { onConflict: 'id_pengguna,id_lencana', ignoreDuplicates: true },
        );
      if (errAch) console.error('Error insert pencapaian_pengguna:', errAch);
    }

    return json({ totals: toTotals(gam), newAchievements: earned.map((a) => a.kode_lencana), streakBonusXp });
  } catch (err) {
    console.error('Unhandled error complete-level:', err);
    return json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});