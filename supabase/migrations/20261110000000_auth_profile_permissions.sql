-- Authenticated users may read their own profile; RLS enforces row ownership.
grant select on public.pengguna to authenticated;
