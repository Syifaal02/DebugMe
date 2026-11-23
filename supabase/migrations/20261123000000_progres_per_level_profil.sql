-- =============================================================
-- Perbaikan setelah 20261120000000_sync_kurikulum_schema.sql (PIC: Backend 1)
-- 1. progres_pengguna kembali "satu baris per level" seperti yang dipakai Edge Function
--    check-answer / complete-level dan progressService.pull:
--    soal_terjawab (id soal yang sudah benar), jumlah_benar, jumlah_salah, unik (id_pengguna, id_level).
-- 2. Kolom profil yang dipakai halaman Profil (nama lengkap, sekolah, status, hobi).
-- 3. Hak tulis siswa dicabut lagi untuk tabel yang dibuat ulang (tulis hanya lewat Edge Function).
-- Aman dijalankan berulang & aman jika sebagian kolom sudah ditambah manual di dashboard.
-- =============================================================
begin;

-- ---------- 1. progres_pengguna per level ----------
alter table public.progres_pengguna add column if not exists soal_terjawab text[] not null default '{}';
alter table public.progres_pengguna add column if not exists jumlah_benar int not null default 0;
alter table public.progres_pengguna add column if not exists jumlah_salah int not null default 0;

-- data lama format "per soal" → gabungkan ke satu baris per level
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'progres_pengguna' and column_name = 'id_soal') then
    update public.progres_pengguna p
      set soal_terjawab = agg.soal
      from (
        select id_pengguna, id_level, array_agg(distinct id_soal) filter (where id_soal is not null) as soal
        from public.progres_pengguna group by id_pengguna, id_level
      ) agg
      where p.id_pengguna = agg.id_pengguna and p.id_level = agg.id_level and agg.soal is not null;
  end if;
end $$;

delete from public.progres_pengguna a
  using public.progres_pengguna b
  where a.id_pengguna = b.id_pengguna and a.id_level = b.id_level and a.id_progres::text > b.id_progres::text;

alter table public.progres_pengguna drop constraint if exists progres_pengguna_id_pengguna_id_soal_key;
alter table public.progres_pengguna drop column if exists id_soal;
alter table public.progres_pengguna alter column status_selesai set default false;
alter table public.progres_pengguna alter column waktu_selesai drop default;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'progres_pengguna_id_pengguna_id_level_key') then
    alter table public.progres_pengguna
      add constraint progres_pengguna_id_pengguna_id_level_key unique (id_pengguna, id_level);
  end if;
end $$;

-- ---------- 2. kolom profil ----------
alter table public.pengguna add column if not exists nama_lengkap text;
alter table public.pengguna add column if not exists asal_sekolah text;
alter table public.pengguna add column if not exists status_pengguna text;
alter table public.pengguna add column if not exists hobi text;

-- siswa hanya boleh mengubah kolom profil (bukan heart). Hak UPDATE tingkat tabel harus
-- dicabut dulu, kalau tidak grant per kolom tidak membatasi apa pun.
revoke insert, update, delete on public.pengguna from authenticated, anon;
grant update (nama_pengguna, avatar_url, nama_lengkap, asal_sekolah, status_pengguna, hobi)
  on public.pengguna to authenticated;
do $$
begin
  -- kolom tambahan yang dibuat manual di beberapa database (profilService lama)
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'pengguna' and column_name = 'username') then
    grant update (username) on public.pengguna to authenticated;
  end if;
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'pengguna' and column_name = 'foto_profil') then
    grant update (foto_profil) on public.pengguna to authenticated;
  end if;
end $$;

-- ---------- 3. XP/streak & tabel progres: tulis hanya lewat Edge Function (service role) ----------
revoke insert, update, delete on public.gamifikasi_pengguna from authenticated, anon;
revoke insert, update, delete on public.progres_pengguna from authenticated, anon;
revoke insert, update, delete on public.pencapaian_pengguna from authenticated, anon;
revoke insert, update, delete on public.tantangan_soal from authenticated, anon;
revoke insert, update, delete on public.tingkatan_level, public.modul_belajar,
  public.materi_microlearning, public.lencana_pencapaian from authenticated, anon;

-- soal hanya untuk user yang login (view berjalan sebagai owner, jadi tidak tersaring RLS)
revoke all on public.tantangan_soal_publik from anon;

commit;
