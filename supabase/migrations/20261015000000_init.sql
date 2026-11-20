-- =============================================================
-- DebugMe — skema awal (mengikuti ERD Gambar 2.11 proposal)
-- PIC: Backend 1 (Data & Akun). Jalankan di Supabase SQL Editor
-- atau `npx supabase db push`.
-- =============================================================

-- ---------- PENGGUNA (1-1 dengan auth.users) ----------
create table public.pengguna (
  id_pengguna uuid primary key references auth.users (id) on delete cascade,
  nama_pengguna text not null,
  email text,
  avatar_url text,
  sisa_nyawa int not null default 5 check (sisa_nyawa between 0 and 5),
  waktu_nyawa_berkurang timestamptz,          -- waktu heart habis (timer pemulihan 5 menit)
  tanggal_dibuat timestamptz not null default now()
);

-- ---------- GAMIFIKASI_PENGGUNA ----------
create table public.gamifikasi_pengguna (
  id_gamifikasi bigint generated always as identity primary key,
  id_pengguna uuid not null unique references public.pengguna (id_pengguna) on delete cascade,
  total_xp int not null default 0 check (total_xp >= 0),
  xp_hari_ini int not null default 0,
  streak_saat_ini int not null default 0,
  rekor_streak_terbaik int not null default 0,
  tanggal_aktif_terakhir date
);

-- ---------- KURIKULUM ----------
create table public.modul_belajar (
  id_modul bigint primary key,
  judul_modul text not null,
  deskripsi_modul text,
  urutan_modul int not null default 1
);

create table public.tingkatan_level (
  id_level bigint primary key,
  id_modul bigint not null references public.modul_belajar (id_modul) on delete cascade,
  slug text not null unique,
  nama_level text not null,
  deskripsi_level text,
  konsep_kunci text[] not null default '{}',
  urutan_level int not null,
  hadiah_xp int not null default 20
);

create table public.materi_microlearning (
  id_materi text primary key,
  id_level bigint not null references public.tingkatan_level (id_level) on delete cascade,
  judul_materi text not null,
  urutan_materi int not null,
  konten jsonb not null              -- objek Material (lihat src/types/content.ts)
);

create table public.tantangan_soal (
  id_soal text primary key,
  id_level bigint not null references public.tingkatan_level (id_level) on delete cascade,
  tipe_soal text not null check (tipe_soal in ('multiple_choice','fill_code','arrange_code','run_code')),
  urutan_soal int not null,
  konten jsonb not null,             -- objek Challenge TANPA kunci jawaban
  kunci_jawaban jsonb not null,      -- hanya dibaca Edge Function (service role)
  petunjuk_remedial text
);

-- View publik soal: tanpa kunci_jawaban. Siswa membaca dari sini.
create view public.tantangan_soal_publik as
  select id_soal, id_level, tipe_soal, urutan_soal, konten from public.tantangan_soal;

-- ---------- PROGRES & PENCAPAIAN ----------
create table public.progres_pengguna (
  id_progres bigint generated always as identity primary key,
  id_pengguna uuid not null references public.pengguna (id_pengguna) on delete cascade,
  id_level bigint not null references public.tingkatan_level (id_level) on delete cascade,
  status_selesai boolean not null default false,
  soal_terjawab text[] not null default '{}',   -- id soal yang sudah benar (cegah XP ganda)
  jumlah_benar int not null default 0,
  jumlah_salah int not null default 0,
  waktu_selesai timestamptz,
  unique (id_pengguna, id_level)
);

create table public.lencana_pencapaian (
  id_lencana bigint generated always as identity primary key,
  kode_lencana text not null unique,
  judul_lencana text not null,
  deskripsi_lencana text,
  ikon text,
  syarat_pembukaan jsonb not null    -- AchievementDef.condition
);

create table public.pencapaian_pengguna (
  id_pencapaian_user bigint generated always as identity primary key,
  id_pengguna uuid not null references public.pengguna (id_pengguna) on delete cascade,
  id_lencana bigint not null references public.lencana_pencapaian (id_lencana) on delete cascade,
  waktu_diraih timestamptz not null default now(),
  unique (id_pengguna, id_lencana)
);

-- ---------- Trigger: buat baris pengguna & gamifikasi saat sign up ----------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.pengguna (id_pengguna, nama_pengguna, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nama_pengguna', case when new.is_anonymous then 'Siswa Tamu' else split_part(new.email, '@', 1) end),
    new.email
  );
  insert into public.gamifikasi_pengguna (id_pengguna) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================
-- Row Level Security: siswa hanya bisa mengakses datanya sendiri.
-- Penulisan XP / heart / progres HANYA lewat Edge Function (service role).
-- =============================================================
alter table public.pengguna enable row level security;
alter table public.gamifikasi_pengguna enable row level security;
alter table public.modul_belajar enable row level security;
alter table public.tingkatan_level enable row level security;
alter table public.materi_microlearning enable row level security;
alter table public.tantangan_soal enable row level security;
alter table public.progres_pengguna enable row level security;
alter table public.lencana_pencapaian enable row level security;
alter table public.pencapaian_pengguna enable row level security;

create policy "pengguna: baca milik sendiri" on public.pengguna
  for select using (auth.uid() = id_pengguna);
create policy "pengguna: ubah profil sendiri" on public.pengguna
  for update using (auth.uid() = id_pengguna);
-- cegah siswa mengubah heart sendiri
revoke update (sisa_nyawa, waktu_nyawa_berkurang) on public.pengguna from authenticated, anon;

create policy "gamifikasi: baca milik sendiri" on public.gamifikasi_pengguna
  for select using (auth.uid() = id_pengguna);
create policy "progres: baca milik sendiri" on public.progres_pengguna
  for select using (auth.uid() = id_pengguna);
create policy "pencapaian: baca milik sendiri" on public.pencapaian_pengguna
  for select using (auth.uid() = id_pengguna);

-- konten kurikulum boleh dibaca semua user yang login
create policy "konten: baca" on public.modul_belajar for select to authenticated using (true);
create policy "konten: baca" on public.tingkatan_level for select to authenticated using (true);
create policy "konten: baca" on public.materi_microlearning for select to authenticated using (true);
create policy "konten: baca" on public.lencana_pencapaian for select to authenticated using (true);
-- tantangan_soal TIDAK punya policy select → tabel asli (berisi kunci) tertutup.
-- View publik berjalan sebagai owner, jadi bisa dibaca:
grant select on public.tantangan_soal_publik to authenticated;
