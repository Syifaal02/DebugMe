// Tandai level selesai, beri bonus XP (sekali), cek achievement.
// Body: { levelId: number }  →  { totals, newAchievements: string[] }
import { admin, corsHeaders, getUser, json } from '../_shared/client.ts';
import { applyXp, extendStreak, toTotals, type GamRow } from '../_shared/rules.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const user = await getUser(req);
  if (!user) return json({ error: 'Unauthorized' }, 401);
  const { levelId } = await req.json();

  const [{ data: level }, { count: totalSoal }, { data: prog }] = await Promise.all([
    admin.from('tingkatan_level').select('hadiah_xp').eq('id_level', levelId).single(),
    admin.from('tantangan_soal').select('*', { count: 'exact', head: true }).eq('id_level', levelId),
    admin.from('progres_pengguna').select('*').eq('id_pengguna', user.id).eq('id_level', levelId).maybeSingle(),
  ]);
  if (!level) return json({ error: 'Level tidak ditemukan' }, 404);
  if ((prog?.soal_terjawab?.length ?? 0) < (totalSoal ?? 0)) return json({ error: 'Belum semua soal dijawab benar' }, 400);

  const { data: g0 } = await admin.from('gamifikasi_pengguna').select('*').eq('id_pengguna', user.id).single();
  // bonus XP hanya sekali; menyelesaikan pelajaran (termasuk mengulang) selalu memperpanjang streak
  let gam: GamRow = g0!;
  if (!prog?.status_selesai) gam = applyXp(gam, level.hadiah_xp);
  gam = extendStreak(gam);
  await admin
    .from('gamifikasi_pengguna')
    .update({
      total_xp: gam.total_xp,
      xp_hari_ini: gam.xp_hari_ini,
      streak_saat_ini: gam.streak_saat_ini,
      rekor_streak_terbaik: gam.rekor_streak_terbaik,
      tanggal_aktif_terakhir: gam.tanggal_aktif_terakhir,
      tanggal_streak_terakhir: gam.tanggal_streak_terakhir,
    })
    .eq('id_pengguna', user.id);
  if (!prog?.status_selesai) {
    await admin
      .from('progres_pengguna')
      .update({ status_selesai: true, waktu_selesai: new Date().toISOString() })
      .eq('id_pengguna', user.id)
      .eq('id_level', levelId);
  }

  // --- Achievement (TODO Backend 2: lengkapi semua tipe syarat) ---
  const [{ data: all }, { data: owned }, { count: levelsDone }] = await Promise.all([
    admin.from('lencana_pencapaian').select('*'),
    admin.from('pencapaian_pengguna').select('id_lencana').eq('id_pengguna', user.id),
    admin.from('progres_pengguna').select('*', { count: 'exact', head: true }).eq('id_pengguna', user.id).eq('status_selesai', true),
  ]);
  const ownedIds = new Set((owned ?? []).map((o) => o.id_lencana));
  const earned = (all ?? []).filter((a) => {
    if (ownedIds.has(a.id_lencana)) return false;
    const c = a.syarat_pembukaan;
    if (c.type === 'levels_completed') return (levelsDone ?? 0) >= c.value;
    if (c.type === 'level_completed') return c.levelId === levelId;
    if (c.type === 'total_xp') return gam.total_xp >= c.value;
    if (c.type === 'streak_days') return gam.streak_saat_ini >= c.value;
    return false;
  });
  if (earned.length) {
    await admin.from('pencapaian_pengguna').insert(earned.map((a) => ({ id_pengguna: user.id, id_lencana: a.id_lencana })));
  }

  return json({ totals: toTotals(gam), newAchievements: earned.map((a) => a.kode_lencana) });
});
