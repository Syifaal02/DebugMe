-- =============================================================
-- Perbaikan keamanan (PIC: Backend 1 – Data & Akun)
-- Supabase memberi hak UPDATE tingkat TABEL ke role authenticated/anon secara default,
-- sehingga `revoke update (sisa_nyawa, ...)` per kolom di migrasi awal tidak berpengaruh:
-- siswa masih bisa mengisi ulang heart-nya sendiri lewat API. Cabut hak tabelnya, lalu
-- izinkan hanya kolom profil. Heart & XP tetap hanya diubah oleh Edge Function (service role).
-- =============================================================
revoke insert, update, delete on public.pengguna from authenticated, anon;
grant update (nama_pengguna, avatar_url) on public.pengguna to authenticated;

-- Tabel milik siswa lainnya hanya boleh dibaca; penulisan lewat Edge Function.
revoke insert, update, delete on public.gamifikasi_pengguna from authenticated, anon;
revoke insert, update, delete on public.progres_pengguna from authenticated, anon;
revoke insert, update, delete on public.pencapaian_pengguna from authenticated, anon;

-- Soal hanya untuk user yang login (view berjalan sebagai owner, jadi tidak tersaring RLS).
revoke all on public.tantangan_soal_publik from anon;
