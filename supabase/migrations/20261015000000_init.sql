-- ==============================================================================
-- 1. DOMAIN PENGGUNA & GAMIFIKASI
-- ==============================================================================

-- Tabel Pengguna (Terhubung langsung dengan auth.users bawaan Supabase)
CREATE TABLE public.pengguna (
    id_pengguna UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nama_pengguna TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    sisa_nyawa INT DEFAULT 5 NOT NULL,
    waktu_nyawa_berkurang TIMESTAMPTZ,
    tanggal_dibuat TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel Gamifikasi Pengguna (One-to-One dengan Pengguna)
CREATE TABLE public.gamifikasi_pengguna (
    id_pengguna UUID PRIMARY KEY REFERENCES public.pengguna(id_pengguna) ON DELETE CASCADE,
    total_xp INT DEFAULT 0 NOT NULL,
    streak_aktif_harian INT DEFAULT 0 NOT NULL,
    rekor_streak_harian INT DEFAULT 0 NOT NULL,
    tanggal_aktif_terakhir TIMESTAMPTZ DEFAULT NOW()
);


-- ==============================================================================
-- 2. DOMAIN KURIKULUM & MATERI (LEARNING PATH)
-- ==============================================================================

CREATE TABLE public.tingkatan_level (
    id_level UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    urutan_level INT UNIQUE NOT NULL,
    nama_level TEXT NOT NULL,
    syarat_xp INT DEFAULT 0 NOT NULL
);

CREATE TABLE public.modul_belajar (
    id_modul UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_level UUID REFERENCES public.tingkatan_level(id_level) ON DELETE CASCADE,
    judul_modul TEXT NOT NULL,
    deskripsi_modul TEXT,
    urutan_modul INT NOT NULL
);

CREATE TABLE public.materi_microlearning (
    id_materi UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_level UUID REFERENCES public.tingkatan_level(id_level) ON DELETE CASCADE,
    judul_materi TEXT NOT NULL,
    konten_teks TEXT NOT NULL,
    contoh_kode TEXT,
    catatan TEXT,
    urutan_materi INT NOT NULL
);

CREATE TABLE public.tantangan_soal (
    id_soal UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_level UUID REFERENCES public.tingkatan_level(id_level) ON DELETE CASCADE,
    jenis_soal TEXT NOT NULL, -- Contoh: 'pilihan_ganda', 'lengkapi_kode'
    pertanyaan TEXT NOT NULL,
    opsi_jawaban JSONB, -- Fleksibel untuk berbagai jenis soal
    kunci_jawaban TEXT NOT NULL,
    petunjuk_remedial TEXT
);


-- ==============================================================================
-- 3. DOMAIN REKAM JEJAK (PROGRESS) & PENCAPAIAN
-- ==============================================================================

CREATE TABLE public.progres_pengguna (
    id_progres UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_pengguna UUID REFERENCES public.pengguna(id_pengguna) ON DELETE CASCADE,
    id_level UUID REFERENCES public.tingkatan_level(id_level) ON DELETE CASCADE,
    id_soal UUID REFERENCES public.tantangan_soal(id_soal) ON DELETE CASCADE,
    status_selesai BOOLEAN DEFAULT FALSE,
    waktu_selesai TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(id_pengguna, id_soal) -- Mencegah duplikasi pengerjaan soal yang sama
);

CREATE TABLE public.lencana_pencapaian (
    id_lencana UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    judul_lencana TEXT NOT NULL,
    deskripsi_lencana TEXT NOT NULL,
    syarat_pencapaian TEXT NOT NULL
);

CREATE TABLE public.pencapaian_pengguna (
    id_pencapaian_user UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_pengguna UUID REFERENCES public.pengguna(id_pengguna) ON DELETE CASCADE,
    id_lencana UUID REFERENCES public.lencana_pencapaian(id_lencana) ON DELETE CASCADE,
    waktu_diraih TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(id_pengguna, id_lencana)
);


-- ==============================================================================
-- 4. OTOMATISASI (DATABASE TRIGGERS)
-- ==============================================================================

-- Fungsi untuk membuat profil otomatis saat registrasi di Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.pengguna (id_pengguna, nama_pengguna, email)
  VALUES (new.id, COALESCE(new.raw_user_meta_data->>'nama_pengguna', 'Siswa'), new.email);
  
  INSERT INTO public.gamifikasi_pengguna (id_pengguna)
  VALUES (new.id);
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger yang memanggil fungsi di atas setiap ada insert ke auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ==============================================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ==============================================================================

-- Aktifkan RLS untuk semua tabel
ALTER TABLE public.pengguna ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamifikasi_pengguna ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tingkatan_level ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modul_belajar ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materi_microlearning ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tantangan_soal ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progres_pengguna ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lencana_pencapaian ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pencapaian_pengguna ENABLE ROW LEVEL SECURITY;

-- Kebijakan Akses Kurikulum (Bisa dibaca oleh semua user yang sudah login/anonim)
CREATE POLICY "Materi dan Soal dapat dibaca oleh pengguna terautentikasi" ON public.tingkatan_level FOR SELECT USING (auth.role() IN ('authenticated', 'anon'));
CREATE POLICY "Materi dan Soal dapat dibaca oleh pengguna terautentikasi" ON public.modul_belajar FOR SELECT USING (auth.role() IN ('authenticated', 'anon'));
CREATE POLICY "Materi dan Soal dapat dibaca oleh pengguna terautentikasi" ON public.materi_microlearning FOR SELECT USING (auth.role() IN ('authenticated', 'anon'));
CREATE POLICY "Materi dan Soal dapat dibaca oleh pengguna terautentikasi" ON public.tantangan_soal FOR SELECT USING (auth.role() IN ('authenticated', 'anon'));
CREATE POLICY "Lencana dapat dibaca oleh pengguna terautentikasi" ON public.lencana_pencapaian FOR SELECT USING (auth.role() IN ('authenticated', 'anon'));

-- Kebijakan Akses Data Personal (Hanya bisa dibaca & diubah oleh pemilik akun)
CREATE POLICY "Pengguna mengelola profil sendiri" ON public.pengguna FOR ALL USING (auth.uid() = id_pengguna);
CREATE POLICY "Pengguna mengelola gamifikasi sendiri" ON public.gamifikasi_pengguna FOR ALL USING (auth.uid() = id_pengguna);
CREATE POLICY "Pengguna mengelola progres sendiri" ON public.progres_pengguna FOR ALL USING (auth.uid() = id_pengguna);
CREATE POLICY "Pengguna melihat pencapaian sendiri" ON public.pencapaian_pengguna FOR ALL USING (auth.uid() = id_pengguna);