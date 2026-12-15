-- =====================================================================
-- Amuwa admin panel: keep the admins list in step when an admin changes their email.
-- Run once in Supabase SQL Editor. Safe to run again.
-- Sign-in already works by account id, so this only keeps the email shown in public.admins correct.
-- =====================================================================

create or replace function private.sync_admin_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.admins set email = new.email where user_id = new.id;
  return new;
end $$;

drop trigger if exists sync_admin_email on auth.users;
create trigger sync_admin_email after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function private.sync_admin_email();
