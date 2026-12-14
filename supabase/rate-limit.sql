-- =====================================================================
-- Amuwa: spam protection (rate limits) for the website forms in Supabase.
-- Run once in SQL Editor, after setup.sql. Safe to run again.
--
-- Limits for website visitors (the publishable key). Your dashboard, SQL Editor and imports are never limited.
--   - one visitor (internet address): at most 10 form entries in 10 minutes, and 30 in one day
--   - the whole website: at most 300 form entries in one hour (stops a bot army filling the tables)
--   - the same phone number or email: at most 5 entries in one hour on each form
-- When a limit is hit, Supabase refuses the entry. The website still saves it in the Google Sheet,
-- which has its own flood guard, so a real customer is not lost.
-- =====================================================================

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.form_hits (
  id      bigint generated always as identity primary key,
  at      timestamptz not null default now(),
  ip      text,
  tbl     text not null,
  who     text                       -- digits of the phone, or the email, when the form has one
);
create index if not exists form_hits_at_idx  on private.form_hits (at);
create index if not exists form_hits_ip_idx  on private.form_hits (ip, at);
create index if not exists form_hits_who_idx on private.form_hits (tbl, who, at);
revoke all on private.form_hits from public, anon, authenticated;

create or replace function private.form_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  hdr  json;
  v_ip  text;
  v_who text;
  n    int;
begin
  -- only website visitors are limited
  -- (inside this function current_user is its owner, so the visitor's role is read from the session)
  if coalesce(current_setting('role', true), '') <> 'anon' then return new; end if;

  begin hdr := nullif(current_setting('request.headers', true), '')::json; exception when others then hdr := null; end;
  v_ip := coalesce(hdr->>'cf-connecting-ip', split_part(coalesce(hdr->>'x-forwarded-for', ''), ',', 1), hdr->>'x-real-ip');
  v_ip := nullif(btrim(v_ip), '');

  v_who := case
    when to_jsonb(new) ? 'phone' and coalesce(to_jsonb(new)->>'phone', '') <> '' then right(regexp_replace(to_jsonb(new)->>'phone', '\D', '', 'g'), 10)
    when to_jsonb(new) ? 'email' and coalesce(to_jsonb(new)->>'email', '') <> '' then lower(to_jsonb(new)->>'email')
    else null end;

  select count(*) into n from private.form_hits where at > now() - interval '1 hour';
  if n >= 300 then raise exception 'Too many form entries right now. Please try again later.' using errcode = 'P0001'; end if;

  if v_ip is not null then
    select count(*) into n from private.form_hits where ip = v_ip and at > now() - interval '10 minutes';
    if n >= 10 then raise exception 'Too many form entries from this connection. Please try again later.' using errcode = 'P0001'; end if;
    select count(*) into n from private.form_hits where ip = v_ip and at > now() - interval '1 day';
    if n >= 30 then raise exception 'Too many form entries from this connection today.' using errcode = 'P0001'; end if;
  end if;

  if v_who is not null and v_who <> '' then
    select count(*) into n from private.form_hits where tbl = TG_TABLE_NAME and form_hits.who = v_who and at > now() - interval '1 hour';
    if n >= 5 then raise exception 'Too many entries with these details. Please try again later.' using errcode = 'P0001'; end if;
  end if;

  insert into private.form_hits (ip, tbl, who) values (v_ip, TG_TABLE_NAME, v_who);
  delete from private.form_hits where at < now() - interval '2 days';   -- keep the log small; it holds no names or messages
  return new;
end $$;

revoke all on function private.form_rate_limit() from public, anon, authenticated;

drop trigger if exists form_rate_limit on public.contact_enquiries;
create trigger form_rate_limit before insert on public.contact_enquiries for each row execute function private.form_rate_limit();
drop trigger if exists form_rate_limit on public.job_applications;
create trigger form_rate_limit before insert on public.job_applications for each row execute function private.form_rate_limit();
drop trigger if exists form_rate_limit on public.business_partners;
create trigger form_rate_limit before insert on public.business_partners for each row execute function private.form_rate_limit();
drop trigger if exists form_rate_limit on public.newsletter_subscribers;
create trigger form_rate_limit before insert on public.newsletter_subscribers for each row execute function private.form_rate_limit();
