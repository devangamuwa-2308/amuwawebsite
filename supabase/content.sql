-- =====================================================================
-- Amuwa admin panel, part 2: change prices, text and photos on the website.
-- Run once in Supabase SQL Editor, after admin.sql (or admin-no-mfa.sql). Safe to run again.
--
-- site_content: what the admin changed. Website visitors may only READ it (it is what the pages show).
--   key "pricing"        -> the full price list used by pricing.html
--   key "page:<name>"    -> text, link and photo changes for one page, e.g. "page:about-us", "page:index"
-- site-media: photos the admin uploads. Anyone can view them (they are on the website); only the admin can add or delete.
-- =====================================================================

create table if not exists public.site_content (
  key         text primary key check (key ~ '^(pricing|page:[a-z0-9-]{1,80})$'),
  value       jsonb not null check (pg_column_size(value) < 400000),
  updated_at  timestamptz not null default now(),
  updated_by  text
);
alter table public.site_content enable row level security;
revoke all on public.site_content from anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;

drop policy if exists "anyone reads site content" on public.site_content;
create policy "anyone reads site content" on public.site_content for select to anon, authenticated using (true);
drop policy if exists "admin adds site content" on public.site_content;
create policy "admin adds site content" on public.site_content for insert to authenticated with check (public.is_admin());
drop policy if exists "admin changes site content" on public.site_content;
create policy "admin changes site content" on public.site_content for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin removes site content" on public.site_content;
create policy "admin removes site content" on public.site_content for delete to authenticated using (public.is_admin());

-- the server fills in when and by whom (the browser cannot fake it)
create or replace function private.site_content_stamp() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  new.updated_by := coalesce(auth.jwt() ->> 'email', 'unknown');
  return new;
end $$;
drop trigger if exists site_content_stamp on public.site_content;
create trigger site_content_stamp before insert or update on public.site_content
  for each row execute function private.site_content_stamp();

-- photo storage: public to view, 5 MB, pictures only
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/webp','image/jpeg','image/png'];

drop policy if exists "admin uploads site photos" on storage.objects;
create policy "admin uploads site photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and public.is_admin() and name ~ '^img/[0-9]{4}/[0-9]{2}/[a-z0-9-]{8,60}\.(webp|jpg|png)$');
drop policy if exists "admin lists site photos" on storage.objects;
create policy "admin lists site photos" on storage.objects for select to authenticated
  using (bucket_id = 'site-media' and public.is_admin());
drop policy if exists "admin deletes site photos" on storage.objects;
create policy "admin deletes site photos" on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and public.is_admin());
