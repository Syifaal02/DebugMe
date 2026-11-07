-- =============================================================
-- Streak ala Duolingo (PIC: Backend 2 – Gamifikasi)
-- Streak sekarang bertambah saat pelajaran pertama hari ini SELESAI (complete-level),
-- bukan saat menjawab benar. Butuh tanggal terpisah dari tanggal_aktif_terakhir
-- (yang tetap dipakai untuk mereset XP harian).
-- =============================================================
alter table public.gamifikasi_pengguna
  add column if not exists tanggal_streak_terakhir date;

-- data lama: anggap streak terakhir diperpanjang pada hari aktif terakhir
update public.gamifikasi_pengguna
  set tanggal_streak_terakhir = tanggal_aktif_terakhir
  where tanggal_streak_terakhir is null and streak_saat_ini > 0;
