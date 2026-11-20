BEGIN;

-- 1. Hapus tabel lama yang strukturnya bentrok (urutan dari anak ke induk)
DROP TABLE IF EXISTS public.pencapaian_pengguna CASCADE;
DROP TABLE IF EXISTS public.progres_pengguna CASCADE;
DROP TABLE IF EXISTS public.tantangan_soal CASCADE;
DROP TABLE IF EXISTS public.materi_microlearning CASCADE;
DROP TABLE IF EXISTS public.modul_belajar CASCADE;
DROP TABLE IF EXISTS public.tingkatan_level CASCADE;
DROP TABLE IF EXISTS public.lencana_pencapaian CASCADE;

-- 2. Buat ulang tabel sesuai struktur scripts/content-rows.js & seed.sql
CREATE TABLE public.modul_belajar (
    id_modul INT PRIMARY KEY,
    judul_modul TEXT NOT NULL,
    deskripsi_modul TEXT,
    urutan_modul INT NOT NULL
);

CREATE TABLE public.tingkatan_level (
    id_level INT PRIMARY KEY,
    id_modul INT REFERENCES public.modul_belajar(id_modul) ON DELETE CASCADE,
    slug TEXT UNIQUE NOT NULL,
    nama_level TEXT NOT NULL,
    deskripsi_level TEXT,
    konsep_kunci TEXT[] DEFAULT '{}',
    urutan_level INT UNIQUE NOT NULL,
    hadiah_xp INT DEFAULT 20 NOT NULL
);

CREATE TABLE public.materi_microlearning (
    id_materi TEXT PRIMARY KEY,
    id_level INT REFERENCES public.tingkatan_level(id_level) ON DELETE CASCADE,
    judul_materi TEXT NOT NULL,
    urutan_materi INT NOT NULL,
    konten JSONB NOT NULL
);

CREATE TABLE public.tantangan_soal (
    id_soal TEXT PRIMARY KEY,
    id_level INT REFERENCES public.tingkatan_level(id_level) ON DELETE CASCADE,
    tipe_soal TEXT NOT NULL,
    urutan_soal INT NOT NULL,
    konten JSONB NOT NULL,
    kunci_jawaban TEXT NOT NULL,
    petunjuk_remedial TEXT
);

CREATE TABLE public.lencana_pencapaian (
    id_lencana UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kode_lencana TEXT UNIQUE NOT NULL,
    judul_lencana TEXT NOT NULL,
    deskripsi_lencana TEXT NOT NULL,
    ikon TEXT,
    syarat_pembukaan JSONB
);

CREATE TABLE public.progres_pengguna (
    id_progres UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_pengguna UUID REFERENCES public.pengguna(id_pengguna) ON DELETE CASCADE,
    id_level INT REFERENCES public.tingkatan_level(id_level) ON DELETE CASCADE,
    id_soal TEXT REFERENCES public.tantangan_soal(id_soal) ON DELETE CASCADE,
    status_selesai BOOLEAN DEFAULT FALSE,
    waktu_selesai TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(id_pengguna, id_soal)
);

CREATE TABLE public.pencapaian_pengguna (
    id_pencapaian_user UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_pengguna UUID REFERENCES public.pengguna(id_pengguna) ON DELETE CASCADE,
    id_lencana UUID REFERENCES public.lencana_pencapaian(id_lencana) ON DELETE CASCADE,
    waktu_diraih TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(id_pengguna, id_lencana)
);

-- 3. Pasang kembali RLS & Policy baca publik
ALTER TABLE public.modul_belajar ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tingkatan_level ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materi_microlearning ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tantangan_soal ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lencana_pencapaian ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progres_pengguna ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pencapaian_pengguna ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Baca modul" ON public.modul_belajar FOR SELECT USING (true);
CREATE POLICY "Baca level" ON public.tingkatan_level FOR SELECT USING (true);
CREATE POLICY "Baca materi" ON public.materi_microlearning FOR SELECT USING (true);
CREATE POLICY "Baca lencana" ON public.lencana_pencapaian FOR SELECT USING (true);
CREATE POLICY "Progres milik sendiri" ON public.progres_pengguna FOR SELECT USING (auth.uid() = id_pengguna);
CREATE POLICY "Pencapaian milik sendiri" ON public.pencapaian_pengguna FOR SELECT USING (auth.uid() = id_pengguna);

CREATE OR REPLACE VIEW public.tantangan_soal_publik AS
SELECT id_soal, id_level, tipe_soal, urutan_soal, konten
FROM public.tantangan_soal;

GRANT SELECT ON public.tantangan_soal_publik TO authenticated;
REVOKE ALL ON public.tantangan_soal_publik FROM anon;

COMMIT;