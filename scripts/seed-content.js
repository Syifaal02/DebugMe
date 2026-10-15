#!/usr/bin/env node
/**
 * Upload konten src/content/*.json ke Supabase: `npm run seed:content`
 * Butuh env: EXPO_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY (JANGAN commit service key!).
 * Kunci jawaban dipisah ke kolom tantangan_soal.kunci_jawaban yang tidak bisa dibaca siswa.
 * PIC: Backend 1.
 */
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// baca .env sederhana
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Set EXPO_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY dulu.');
  process.exit(1);
}
const db = createClient(url, key);
const C = path.join(__dirname, '..', 'src', 'content');
const read = (p) => JSON.parse(fs.readFileSync(path.join(C, p), 'utf8'));

async function up(table, rows, onConflict) {
  if (!rows.length) return;
  const { error } = await db.from(table).upsert(rows, { onConflict });
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`✓ ${table}: ${rows.length}`);
}

(async () => {
  const mod = read('module.json');
  await up('modul_belajar', [{ id_modul: mod.id, judul_modul: mod.title, deskripsi_modul: mod.description, urutan_modul: 1 }], 'id_modul');

  const levels = fs.readdirSync(path.join(C, 'levels')).filter((f) => f.endsWith('.json')).map((f) => read('levels/' + f));
  await up(
    'tingkatan_level',
    levels.map((l) => ({
      id_level: l.id, id_modul: mod.id, slug: l.slug, nama_level: l.title, deskripsi_level: l.description,
      konsep_kunci: l.keyConcepts, urutan_level: l.order, hadiah_xp: l.xpBonus,
    })),
    'id_level',
  );
  await up(
    'materi_microlearning',
    levels.flatMap((l) => l.materials.map((m) => ({ id_materi: m.id, id_level: l.id, judul_materi: m.title, urutan_materi: m.order, konten: m }))),
    'id_materi',
  );
  await up(
    'tantangan_soal',
    levels.flatMap((l) =>
      l.challenges.map((c) => {
        const { answer, expectedOutput, ...publicPart } = c;
        return {
          id_soal: c.id, id_level: l.id, tipe_soal: c.type, urutan_soal: c.order,
          konten: publicPart,
          kunci_jawaban: c.type === 'run_code' ? expectedOutput : answer,
          petunjuk_remedial: c.feedbackWrong,
        };
      }),
    ),
    'id_soal',
  );
  const { achievements } = read('achievements.json');
  await up(
    'lencana_pencapaian',
    achievements.map((a) => ({ kode_lencana: a.id, judul_lencana: a.title, deskripsi_lencana: a.description, ikon: a.icon, syarat_pembukaan: a.condition })),
    'kode_lencana',
  );
  console.log('Selesai.');
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
