-- =====================================================================
-- Amuwa admin panel: switch to email + password login only (no two-step code).
-- Run once in Supabase SQL Editor. Safe to run again.
-- After this, a listed admin who signs in with email and password can manage the leads.
-- =====================================================================

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Remove the half-finished authenticator setup started from the admin page
delete from auth.mfa_factors where user_id in (select user_id from public.admins);
