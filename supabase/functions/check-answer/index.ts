// Challenge Evaluator + Heart System Engine + Gamification Engine (sisi server).
// Body: { levelId: number, challengeId: string, answer: string | string[] }
// Respons: EvaluateResult (src/types/user.ts)
import { admin, corsHeaders, getUser, json } from '../_shared/client.ts';
import { applyXp, resolveHearts, toTotals, XP_PER_CHALLENGE } from '../_shared/rules.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const user = await getUser(req);
  if (!user) return json({ error: 'Unauthorized' }, 401);

  const { levelId, challengeId, answer } = await req.json();

  const { data: soal } = await admin
    .from('tantangan_soal')
    .select('id_level, tipe_soal, konten, kunci_jawaban')
    .eq('id_soal', challengeId)
    .single();
  if (!soal || soal.id_level !== levelId) return json({ error: 'Soal tidak ditemukan' }, 404);

  const { data: p } = await admin.from('pengguna').select('sisa_nyawa, waktu_nyawa_berkurang').eq('id_pengguna', user.id).single();
  let { hearts, lostAt } = resolveHearts(p!.sisa_nyawa, p!.waktu_nyawa_berkurang);
  if (hearts <= 0) return json({ error: 'HEARTS_EMPTY' }, 409);

  const key = soal.kunci_jawaban;
  const correct =
    Array.isArray(key) ? JSON.stringify(answer) === JSON.stringify(key) : String(answer).trim() === String(key).trim();

  // progres level (untuk mencegah XP ganda)
  const { data: prog } = await admin
    .from('progres_pengguna')
    .select('*')
    .eq('id_pengguna', user.id)
    .eq('id_level', levelId)
    .maybeSingle();
  const solved: string[] = prog?.soal_terjawab ?? [];
  const xp = correct && !solved.includes(challengeId) ? (soal.konten.xp ?? XP_PER_CHALLENGE) : 0;

  const { data: g } = await admin.from('gamifikasi_pengguna').select('*').eq('id_pengguna', user.id).single();
  let gam = g!;
  if (correct) {
    gam = applyXp(gam, xp);
    await admin
      .from('gamifikasi_pengguna')
      .update({ total_xp: gam.total_xp, xp_hari_ini: gam.xp_hari_ini, tanggal_aktif_terakhir: gam.tanggal_aktif_terakhir })
      .eq('id_pengguna', user.id);
  } else {
    hearts = Math.max(0, hearts - 1);
    if (hearts === 0) lostAt = new Date().toISOString();
  }
  await admin.from('pengguna').update({ sisa_nyawa: hearts, waktu_nyawa_berkurang: lostAt }).eq('id_pengguna', user.id);

  await admin.from('progres_pengguna').upsert(
    {
      id_pengguna: user.id,
      id_level: levelId,
      soal_terjawab: correct && !solved.includes(challengeId) ? [...solved, challengeId] : solved,
      jumlah_benar: (prog?.jumlah_benar ?? 0) + (correct ? 1 : 0),
      jumlah_salah: (prog?.jumlah_salah ?? 0) + (correct ? 0 : 1),
    },
    { onConflict: 'id_pengguna,id_level' },
  );

  return json({
    correct,
    feedback: correct ? soal.konten.feedbackCorrect : soal.konten.feedbackWrong || soal.petunjuk_remedial,
    xpGained: xp,
    hearts,
    heartLostAt: lostAt,
    correctAnswer: correct ? undefined : key,
    totals: toTotals(gam),
  });
});
