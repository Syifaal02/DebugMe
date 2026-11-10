-- =============================================================
-- Foto profil (PIC: Backend 1 – Data & Akun)
-- Bucket publik `avatar`: siapa pun bisa MELIHAT foto lewat URL publik,
-- tetapi siswa hanya bisa mengunggah/mengganti/menghapus file di folder miliknya: avatar/<id_pengguna>/...
-- =============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatar', 'avatar', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatar: baca milik sendiri" on storage.objects;
drop policy if exists "avatar: unggah milik sendiri" on storage.objects;
drop policy if exists "avatar: ganti milik sendiri" on storage.objects;
drop policy if exists "avatar: hapus milik sendiri" on storage.objects;

create policy "avatar: baca milik sendiri" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatar' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar: unggah milik sendiri" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatar' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar: ganti milik sendiri" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatar' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatar' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar: hapus milik sendiri" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatar' and (storage.foldername(name))[1] = auth.uid()::text);
