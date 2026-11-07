/**
 * Ubah konten src/content/*.json menjadi baris tabel Supabase (lihat supabase/migrations).
 * Dipakai bersama oleh seed-content.js (upload via API) dan build-seed-sql.js (file SQL).
 * Kunci jawaban dipisah ke kolom tantangan_soal.kunci_jawaban yang tidak bisa dibaca siswa.
 * PIC: Backend 1.
 */
const fs = require('fs');
const path = require('path');

const C = path.join(__dirname, '..', 'src', 'content');
const read = (p) => JSON.parse(fs.readFileSync(path.join(C, p), 'utf8'));

function buildRows() {
  const mod = read('module.json');
  const levels = fs
    .readdirSync(path.join(C, 'levels'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => read('levels/' + f))
    .sort((a, b) => a.order - b.order);
  const { achievements } = read('achievements.json');

  return {
    modul_belajar: [{ id_modul: mod.id, judul_modul: mod.title, deskripsi_modul: mod.description, urutan_modul: 1 }],
    tingkatan_level: levels.map((l) => ({
      id_level: l.id,
      id_modul: mod.id,
      slug: l.slug,
      nama_level: l.title,
      deskripsi_level: l.description,
      konsep_kunci: l.keyConcepts,
      urutan_level: l.order,
      hadiah_xp: l.xpBonus,
    })),
    materi_microlearning: levels.flatMap((l) =>
      l.materials.map((m) => ({ id_materi: m.id, id_level: l.id, judul_materi: m.title, urutan_materi: m.order, konten: m })),
    ),
    tantangan_soal: levels.flatMap((l) =>
      l.challenges.map((c) => {
        const { answer, expectedOutput, ...publicPart } = c;
        return {
          id_soal: c.id,
          id_level: l.id,
          tipe_soal: c.type,
          urutan_soal: c.order,
          konten: publicPart,
          kunci_jawaban: c.type === 'run_code' ? expectedOutput : answer,
          petunjuk_remedial: c.feedbackWrong,
        };
      }),
    ),
    lencana_pencapaian: achievements.map((a) => ({
      kode_lencana: a.id,
      judul_lencana: a.title,
      deskripsi_lencana: a.description,
      ikon: a.icon,
      syarat_pembukaan: a.condition,
    })),
  };
}

module.exports = { buildRows };
