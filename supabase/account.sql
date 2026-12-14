-- =====================================================================
-- Amuwa admin panel: your profile (name and photo) on the Account page.
-- Run once in Supabase SQL Editor, after admin.sql. Safe to run again.
-- An admin may change only their own name and photo; nothing else in the admins list.
-- The photo is a small picture (about 200 x 200) kept inside the row, so no file storage is needed.
-- =====================================================================

alter table public.admins add column if not exists display_name text;
alter table public.admins add column if not exists avatar text;

alter table public.admins drop constraint if exists admins_display_name_len;
alter table public.admins add constraint admins_display_name_len check (display_name is null or char_length(display_name) <= 60);
alter table public.admins drop constraint if exists admins_avatar_ok;
alter table public.admins add constraint admins_avatar_ok check (avatar is null or (char_length(avatar) < 70000 and avatar ~ '^data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$'));

grant update (display_name, avatar) on public.admins to authenticated;
drop policy if exists "admins update their own profile" on public.admins;
create policy "admins update their own profile" on public.admins for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
