#!/usr/bin/env node
/**
 * Buat supabase/seed.sql dari src/content/*.json: `npm run seed:sql`
 * Hasilnya bisa di-paste ke Supabase Dashboard → SQL Editor (tidak perlu service key),
 * dan otomatis dijalankan oleh `npx supabase db reset` pada Supabase lokal.
 * Aman dijalankan berulang: baris lama di-update, materi/soal yang sudah dihapus dari JSON ikut dihapus.
 * PIC: Backend 1.
 */
const fs = require('fs');
const path = require('path');
const { buildRows } = require('./content-rows');

const OUT = path.join(__dirname, '..', 'supabase', 'seed.sql');

/** Literal SQL untuk satu nilai. */
function lit(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (Array.isArray(v) && v.every((x) => typeof x === 'string')) {
    return v.length ? `array[${v.map(lit).join(', ')}]::text[]` : `'{}'::text[]`;
  }
  if (typeof v === 'object') return `${lit(JSON.stringify(v))}::jsonb`;
  return `'${String(v).replace(/'/g, "''")}'`;
}

// kolom jsonb yang isinya string/array harus tetap jadi jsonb (mis. kunci_jawaban "A" atau ["f1","f2"])
const JSONB = new Set(['konten', 'kunci_jawaban', 'syarat_pembukaan']);

function upsert(table, rows, key) {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  const values = rows
    .map((r) => '  (' + cols.map((c) => (JSONB.has(c) ? `${lit(JSON.stringify(r[c]))}::jsonb` : lit(r[c]))).join(', ') + ')')
    .join(',\n');
  const updates = cols.filter((c) => c !== key).map((c) => `${c} = excluded.${c}`).join(', ');
  return `insert into public.${table} (${cols.join(', ')}) values\n${values}\non conflict (${key}) do update set ${updates};\n`;
}

const rows = buildRows();
const levelIds = rows.tingkatan_level.map((l) => l.id_level).join(', ');
const ids = (list, k) => list.map((r) => lit(r[k])).join(', ') || 'null';

const sql = `-- =============================================================
-- DebugMe — isi konten modul (materi, soal, achievement).
-- FILE INI DIBUAT OTOMATIS oleh \`npm run seed:sql\` dari src/content/*.json.
-- Jangan diedit manual: ubah JSON-nya, lalu jalankan ulang skripnya.
-- Jalankan SETELAH migrasi supabase/migrations/*.sql.
-- =============================================================
begin;

${upsert('modul_belajar', rows.modul_belajar, 'id_modul')}
${upsert('tingkatan_level', rows.tingkatan_level, 'id_level')}
-- hapus materi/soal yang sudah tidak ada di JSON
delete from public.materi_microlearning
  where id_level in (${levelIds}) and id_materi not in (${ids(rows.materi_microlearning, 'id_materi')});
delete from public.tantangan_soal
  where id_level in (${levelIds}) and id_soal not in (${ids(rows.tantangan_soal, 'id_soal')});

${upsert('materi_microlearning', rows.materi_microlearning, 'id_materi')}
${upsert('tantangan_soal', rows.tantangan_soal, 'id_soal')}
${upsert('lencana_pencapaian', rows.lencana_pencapaian, 'kode_lencana')}
commit;
`;

fs.writeFileSync(OUT, sql);
console.log(
  `✓ ${path.relative(process.cwd(), OUT)}: ${rows.tingkatan_level.length} level, ${rows.materi_microlearning.length} materi, ` +
    `${rows.tantangan_soal.length} soal, ${rows.lencana_pencapaian.length} achievement`,
);
