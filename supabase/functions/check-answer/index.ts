// Challenge Evaluator + Heart System Engine + Gamification Engine (sisi server).
// Body: { levelId: number, challengeId: string, answer: string | string[] }
// Respons: EvaluateResult (src/types/user.ts)
import { admin, corsHeaders, getUser, json } from '../_shared/client.ts';
import { applyXp, resolveHearts, toTotals, XP_PER_CHALLENGE, type GamRow } from '../_shared/rules.ts';

function unwrapJson(val: unknown): unknown {
  let current = val;
  for (let i = 0; i < 2 && typeof current === 'string'; i++) {
    const trimmed = current.trim();
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith('[') && trimmed.endsWith(']'))
    ) {
      try {
        current = JSON.parse(trimmed);
      } catch {
        break;
      }
    } else {
      break;
    }
  }
  return current;
}

function extractText(val: unknown): string {
  const current = unwrapJson(val);
  if (current && typeof current === 'object') {
    const obj = current as Record<string, unknown>;
    if ('id' in obj) return String(obj.id ?? '').trim();
    if ('text' in obj) return String(obj.text ?? '').trim();
  }
  return String(current ?? '').trim();
}

function checkAnswerMatch(
  tipeSoal: string,
  konten: Record<string, unknown>,
  rawKey: unknown,
  rawAnswer: unknown,
): boolean {
  const unwrappedKey = unwrapJson(rawKey);
  const unwrappedAnswer = unwrapJson(rawAnswer);

  // 1. Soal susun kode (arrange_code)
  if (Array.isArray(unwrappedKey)) {
    if (!Array.isArray(unwrappedAnswer) || unwrappedAnswer.length !== unwrappedKey.length) return false;
    const keyArr = unwrappedKey.map(extractText);
    const ansArr = unwrappedAnswer.map(extractText);

    if (JSON.stringify(ansArr) === JSON.stringify(keyArr)) return true;

    const fragments = Array.isArray(konten?.fragments)
      ? (konten.fragments as Array<{ id: string; text: string }>)
      : [];
    if (fragments.length > 0) {
      const idToText = new Map(fragments.map((f) => [extractText(f.id), extractText(f.text)]));
      const expectedTexts = keyArr.map((id) => idToText.get(id) ?? id);
      if (JSON.stringify(ansArr) === JSON.stringify(expectedTexts)) return true;
    }
    return false;
  }

  const keyStr = extractText(unwrappedKey);
  const ansStr = extractText(unwrappedAnswer);

  // Cocok langsung (ID opsi "A", fill_code "==", atau run_code "Positif")
  if (ansStr.toLowerCase() === keyStr.toLowerCase()) return true;

  // 2. Untuk multiple_choice: terima ID ("A"), teks ("1"), maupun format gabungan ("A. 1")
  if (tipeSoal === 'multiple_choice' && Array.isArray(konten?.options)) {
    const options = konten.options as Array<{ id?: string; text?: string } | string>;
    for (const opt of options) {
      if (typeof opt === 'object' && opt !== null) {
        const optId = extractText(opt.id);
        const optText = extractText(opt.text);
        if (optId.toLowerCase() === keyStr.toLowerCase() || optText === keyStr) {
          if (
            ansStr.toLowerCase() === optId.toLowerCase() ||
            ansStr === optText ||
            ansStr.toLowerCase() === `${optId}. ${optText}`.toLowerCase()
          ) {
            return true;
          }
        }
      }
    }
  }

  return false;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const user = await getUser(req);
  if (!user) return json({ error: 'Unauthorized' }, 401);

  const { levelId, challengeId, answer } = await req.json();

  const { data: soal } = await admin
    .from('tantangan_soal')
    .select('id_level, tipe_soal, konten, kunci_jawaban, petunjuk_remedial')
    .eq('id_soal', challengeId)
    .single();
  if (!soal || soal.id_level !== levelId) return json({ error: 'Soal tidak ditemukan' }, 404);

  const { data: p } = await admin
    .from('pengguna')
    .select('sisa_nyawa, waktu_nyawa_berkurang')
    .eq('id_pengguna', user.id)
    .single();
  let { hearts, lostAt } = resolveHearts(p?.sisa_nyawa ?? 5, p?.waktu_nyawa_berkurang ?? null);
  if (hearts <= 0) return json({ error: 'HEARTS_EMPTY' }, 409);

  const key = soal.kunci_jawaban;
  const correct = checkAnswerMatch(soal.tipe_soal, soal.konten ?? {}, key, answer);

  const { data: prog } = await admin
    .from('progres_pengguna')
    .select('*')
    .eq('id_pengguna', user.id)
    .eq('id_level', levelId)
    .maybeSingle();
  const solved: string[] = prog?.soal_terjawab ?? [];
  const xp = correct && !solved.includes(challengeId) ? (soal.konten?.xp ?? XP_PER_CHALLENGE) : 0;

  const { data: g } = await admin.from('gamifikasi_pengguna').select('*').eq('id_pengguna', user.id).maybeSingle();
  let gam: GamRow = {
    total_xp: Number(g?.total_xp ?? 0),
    xp_hari_ini: Number(g?.xp_hari_ini ?? 0),
    streak_saat_ini: Number(g?.streak_saat_ini ?? 0),
    rekor_streak_terbaik: Number(g?.rekor_streak_terbaik ?? 0),
    tanggal_aktif_terakhir: g?.tanggal_aktif_terakhir ?? null,
    tanggal_streak_terakhir: g?.tanggal_streak_terakhir ?? null,
  };

  if (correct && xp > 0) {
    gam = applyXp(gam, xp);
    const { error: gamErr } = await admin.from('gamifikasi_pengguna').upsert(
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
    if (gamErr) console.error('Gagal update gamifikasi_pengguna:', gamErr);
  } else if (!correct) {
    hearts = Math.max(0, hearts - 1);
    if (hearts === 0) lostAt = new Date().toISOString();
  }
  await admin.from('pengguna').update({ sisa_nyawa: hearts, waktu_nyawa_berkurang: lostAt }).eq('id_pengguna', user.id);

  const nextSolved = correct && !solved.includes(challengeId) ? [...solved, challengeId] : solved;
  const nextBenar = (prog?.jumlah_benar ?? 0) + (correct ? 1 : 0);
  const nextSalah = (prog?.jumlah_salah ?? 0) + (correct ? 0 : 1);

  const { error: progErr } = prog
    ? await admin
        .from('progres_pengguna')
        .update({
          soal_terjawab: nextSolved,
          jumlah_benar: nextBenar,
          jumlah_salah: nextSalah,
        })
        .eq('id_pengguna', user.id)
        .eq('id_level', levelId)
    : await admin.from('progres_pengguna').insert({
        id_pengguna: user.id,
        id_level: levelId,
        soal_terjawab: nextSolved,
        jumlah_benar: nextBenar,
        jumlah_salah: nextSalah,
      });

  if (progErr) {
    console.error('Gagal menyimpan progres_pengguna:', progErr);
    return json({ error: `Gagal menyimpan progres: ${progErr.message}` }, 500);
  }

  return json({
    correct,
    feedback: correct ? soal.konten?.feedbackCorrect : soal.konten?.feedbackWrong || soal.petunjuk_remedial,
    xpGained: xp,
    hearts,
    heartLostAt: lostAt,
    correctAnswer: correct ? undefined : unwrapJson(key),
    totals: toTotals(gam),
  });
});