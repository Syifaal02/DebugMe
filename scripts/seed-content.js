  #!/usr/bin/env node
/**
 * Upload konten src/content/*.json ke Supabase: `npm run seed:content`
 * Butuh env: EXPO_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY (JANGAN commit service key!).
 * Tanpa service key? Pakai `npm run seed:sql` lalu jalankan supabase/seed.sql di SQL Editor.
 * PIC: Backend 1.
 */
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const { buildRows } = require('./content-rows');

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

async function up(table, rows, onConflict) {
  if (!rows.length) return;
  const { error } = await db.from(table).upsert(rows, { onConflict });
  if (error) throw new Error(`${table}: ${error.message}`);
  console.log(`✓ ${table}: ${rows.length}`);
}

(async () => {
  const rows = buildRows();
  await up('modul_belajar', rows.modul_belajar, 'id_modul');
  await up('tingkatan_level', rows.tingkatan_level, 'id_level');
  await up('materi_microlearning', rows.materi_microlearning, 'id_materi');
  await up('tantangan_soal', rows.tantangan_soal, 'id_soal');
  await up('lencana_pencapaian', rows.lencana_pencapaian, 'kode_lencana');
  console.log('Selesai.');
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
