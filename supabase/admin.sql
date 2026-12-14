-- =====================================================================
-- Amuwa admin panel (amuwa.com/admin): who may see and manage the leads.
-- Run once in Supabase SQL Editor, after setup.sql. Safe to run again.
--
-- Only accounts listed in public.admins can use the panel, and only after the two-step code (MFA):
-- Supabase marks such a login "aal2". A stolen password alone opens nothing.
-- Website visitors keep exactly the rights they had: add rows, never read.
--
-- Make yourself the admin (once): Authentication > Users > Add user (your email + a strong password,
-- tick "Auto Confirm User"), then run the last line of this file with your email.
-- =====================================================================

create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  added_at   timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;
drop policy if exists "admins see their own row" on public.admins;
create policy "admins see their own row" on public.admins for select to authenticated using (user_id = auth.uid());

-- true only for a listed admin who has passed the two-step code in this login
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((auth.jwt() ->> 'aal') = 'aal2', false)
     and exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- leads: admins may read, update (status, notes) and delete
alter table public.contact_enquiries      add column if not exists notes text;
alter table public.job_applications       add column if not exists notes text;
alter table public.business_partners      add column if not exists notes text;

grant select, update, delete on public.contact_enquiries, public.job_applications, public.business_partners, public.newsletter_subscribers to authenticated;

drop policy if exists "admin reads enquiries" on public.contact_enquiries;
create policy "admin reads enquiries" on public.contact_enquiries for select to authenticated using (public.is_admin());
drop policy if exists "admin updates enquiries" on public.contact_enquiries;
create policy "admin updates enquiries" on public.contact_enquiries for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin deletes enquiries" on public.contact_enquiries;
create policy "admin deletes enquiries" on public.contact_enquiries for delete to authenticated using (public.is_admin());

drop policy if exists "admin reads applications" on public.job_applications;
create policy "admin reads applications" on public.job_applications for select to authenticated using (public.is_admin());
drop policy if exists "admin updates applications" on public.job_applications;
create policy "admin updates applications" on public.job_applications for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin deletes applications" on public.job_applications;
create policy "admin deletes applications" on public.job_applications for delete to authenticated using (public.is_admin());

drop policy if exists "admin reads partners" on public.business_partners;
create policy "admin reads partners" on public.business_partners for select to authenticated using (public.is_admin());
drop policy if exists "admin updates partners" on public.business_partners;
create policy "admin updates partners" on public.business_partners for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin deletes partners" on public.business_partners;
create policy "admin deletes partners" on public.business_partners for delete to authenticated using (public.is_admin());

drop policy if exists "admin reads subscribers" on public.newsletter_subscribers;
create policy "admin reads subscribers" on public.newsletter_subscribers for select to authenticated using (public.is_admin());
drop policy if exists "admin deletes subscribers" on public.newsletter_subscribers;
create policy "admin deletes subscribers" on public.newsletter_subscribers for delete to authenticated using (public.is_admin());

-- CVs: admins may open (download) and delete files in the private cvs bucket
drop policy if exists "admin opens CVs" on storage.objects;
create policy "admin opens CVs" on storage.objects for select to authenticated using (bucket_id = 'cvs' and public.is_admin());
drop policy if exists "admin deletes CVs" on storage.objects;
create policy "admin deletes CVs" on storage.objects for delete to authenticated using (bucket_id = 'cvs' and public.is_admin());

-- Make yourself the admin: put your login email between the quotes and run this line (after creating the user).
-- insert into public.admins (user_id, email) select id, email from auth.users where email = 'YOUR-EMAIL@amuwa.com' on conflict (user_id) do nothing;
