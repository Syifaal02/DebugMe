-- ==============================================================================
-- SEED DATA: LEVEL 1 - KONDISI & NILAI LOGIKA
-- ==============================================================================

-- 1. Insert Tingkatan Level
INSERT INTO public.tingkatan_level (id_level, urutan_level, nama_level, syarat_xp)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 1, 'Kondisi & Nilai Logika', 0);

-- 2. Insert Modul Belajar
INSERT INTO public.modul_belajar (id_modul, id_level, judul_modul, deskripsi_modul, urutan_modul)
VALUES 
  ('22222222-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Dasar Logika C', 'Memahami struktur program C dan nilai boolean (1 atau 0).', 1);

-- 3. Insert Materi Microlearning (3 Materi)
INSERT INTO public.materi_microlearning (id_materi, id_level, judul_materi, konten_teks, contoh_kode, catatan, urutan_materi)
VALUES 
  ('33333333-1111-1111-1111-111111111101', '11111111-1111-1111-1111-111111111111', 'Struktur Program C', 'Setiap program C dijalankan mulai dari fungsi main(). Include <stdio.h> memuat pustaka input-output.', '#include <stdio.h>\nint main() {\n  return 0;\n}', 'Catatan: %d diganti dengan nilai bilangan bulat, dan \n berarti pindah baris.', 1),
  
  ('33333333-1111-1111-1111-111111111102', '11111111-1111-1111-1111-111111111111', 'Kondisi: Benar atau Salah', 'Di bahasa C, kondisi yang benar bernilai 1 dan yang salah bernilai 0. Setiap nilai selain 0 dianggap benar.', NULL, 'Jika hujan, maka bawa payung. Kondisinya: apakah hujan? Jawabannya hanya ya (1) atau tidak (0).', 2),

  ('33333333-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111111', 'Operator Relasional', 'Operator ini digunakan untuk membandingkan dua nilai. Contoh: == (sama dengan), > (lebih besar).', '100 == 100 // Hasilnya 1 (Benar)\n10 > 20 // Hasilnya 0 (Salah)', NULL, 3);

-- 4. Insert Tantangan Soal (5 Soal)
INSERT INTO public.tantangan_soal (id_soal, id_level, jenis_soal, pertanyaan, opsi_jawaban, kunci_jawaban, petunjuk_remedial)
VALUES 
  -- Soal 1: Pilihan Ganda
  ('44444444-1111-1111-1111-111111111101', '11111111-1111-1111-1111-111111111111', 'pilihan_ganda', 'Dalam bahasa C, kondisi yang benar menghasilkan nilai...', '["0", "1", "benar", "-1"]'::jsonb, '1', 'Ingat, bahasa C secara bawaan menggunakan angka 1 untuk merepresentasikan kondisi TRUE/Benar.'),
  
  -- Soal 2: Lengkapi Kode
  ('44444444-1111-1111-1111-111111111102', '11111111-1111-1111-1111-111111111111', 'lengkapi_kode', 'Lengkapi agar hasilnya 1 (benar) jika nilai variabel "nilai" sama dengan 100.', '["nilai ___ 100"]'::jsonb, '==', 'Hampir sampai! Jawaban yang benar menggunakan == untuk membandingkan nilai, bukan = (untuk mengisi nilai).'),
  
  -- Soal 3: Pilihan Ganda
  ('44444444-1111-1111-1111-111111111103', '11111111-1111-1111-1111-111111111111', 'pilihan_ganda', 'Berapakah nilai boolean dari kondisi (50 > 10)?', '["1", "0", "50", "10"]'::jsonb, '1', 'Apakah 50 lebih besar dari 10? Jika iya, maka kondisi bernilai Benar (1).'),
  
  -- Soal 4: Pilihan Ganda
  ('44444444-1111-1111-1111-111111111104', '11111111-1111-1111-1111-111111111111', 'pilihan_ganda', 'Manakah dari nilai berikut yang dianggap SALAH (False) dalam evaluasi kondisi C?', '["-1", "1", "0", "100"]'::jsonb, '0', 'Dalam bahasa C, HANYA angka 0 yang dianggap merepresentasikan nilai False atau salah.'),
  
  -- Soal 5: Lengkapi Kode
  ('44444444-1111-1111-1111-111111111105', '11111111-1111-1111-1111-111111111111', 'lengkapi_kode', 'Gunakan operator yang tepat agar pernyataan ini bernilai 0 (salah).', '["5 ___ 5"]'::jsonb, '!=', 'Gunakan operator tidak sama dengan (!=) agar pernyataan "5 tidak sama dengan 5" menghasilkan nilai Salah (0).');