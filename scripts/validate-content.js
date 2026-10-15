#!/usr/bin/env node
/**
 * Cek konten sebelum commit: `npm run validate:content`
 * - field wajib ada, id unik, opsi/jawaban konsisten, jumlah materi/soal sesuai target.
 * PIC: Konten Materi & Soal.
 */
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'src', 'content', 'levels');
const TARGET = { materials: 3, challenges: 5 };
let errors = 0;
let warnings = 0;
const err = (f, m) => (errors++, console.log(`  ✗ [${f}] ${m}`));
const warn = (f, m) => (warnings++, console.log(`  ! [${f}] ${m}`));
const ids = new Set();

for (const file of fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort()) {
  console.log(file);
  let lvl;
  try {
    lvl = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'));
  } catch (e) {
    err(file, 'JSON tidak valid: ' + e.message);
    continue;
  }
  for (const k of ['id', 'slug', 'order', 'title', 'description', 'keyConcepts', 'xpBonus', 'materials', 'challenges'])
    if (!(k in lvl)) err(file, `field "${k}" tidak ada`);
  if (!lvl.description) warn(file, 'description masih kosong');
  if ((lvl.materials || []).length < TARGET.materials) warn(file, `materi ${lvl.materials.length}/${TARGET.materials}`);
  if ((lvl.challenges || []).length < TARGET.challenges) warn(file, `soal ${lvl.challenges.length}/${TARGET.challenges}`);

  for (const m of lvl.materials || []) {
    if (ids.has(m.id)) err(file, `id duplikat: ${m.id}`);
    ids.add(m.id);
    if (!m.title) err(file, `materi ${m.id}: title kosong`);
    if (!Array.isArray(m.paragraphs) || !m.paragraphs.some(Boolean)) err(file, `materi ${m.id}: paragraphs kosong`);
  }
  for (const c of lvl.challenges || []) {
    const tag = `soal ${c.id}`;
    if (ids.has(c.id)) err(file, `id duplikat: ${c.id}`);
    ids.add(c.id);
    if (!c.prompt) err(file, `${tag}: prompt kosong`);
    if (!c.feedbackCorrect || !c.feedbackWrong) warn(file, `${tag}: feedback benar/salah belum lengkap`);
    switch (c.type) {
      case 'multiple_choice':
        if (!c.options?.some((o) => o.id === c.answer)) err(file, `${tag}: answer "${c.answer}" bukan id opsi`);
        break;
      case 'fill_code':
        if (!c.code?.source?.includes('___')) err(file, `${tag}: code.source harus berisi ___`);
        if (!c.options?.includes(c.answer)) err(file, `${tag}: answer "${c.answer}" tidak ada di options`);
        break;
      case 'arrange_code': {
        const fids = (c.fragments || []).map((f) => f.id);
        if (!Array.isArray(c.answer) || c.answer.some((a) => !fids.includes(a))) err(file, `${tag}: answer harus urutan id fragments`);
        break;
      }
      case 'run_code':
        if (!c.starterCode?.source) err(file, `${tag}: starterCode kosong`);
        if (typeof c.expectedOutput !== 'string') err(file, `${tag}: expectedOutput wajib`);
        break;
      default:
        err(file, `${tag}: type "${c.type}" tidak dikenal`);
    }
  }
}
console.log(`\n${errors} error, ${warnings} peringatan`);
process.exit(errors ? 1 : 0);
