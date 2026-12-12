-- =====================================================================
-- Copy the old Contact Enquiries (imported from the Google Sheet CSV) into contact_enquiries.
-- Use after: (1) setup.sql has run, (2) the CSV was imported as a NEW table named sheet_contact_csv.
-- Run in SQL Editor. Safe to run again: rows already copied are skipped.
-- Works whatever the CSV headers look like ("Received at", "received_at", "Interested in" ...).
-- Dates: finds out by itself whether the sheet writes month first (10/26/2026) or day first (26/10/2026);
-- any value it cannot read is kept in "extra".
-- =====================================================================

create or replace function pg_temp.sheet_date(v text, month_first boolean) returns timestamptz language plpgsql as $$
declare t text := btrim(coalesce(v, '')); fmt text;
begin
  if t = '' then return null; end if;
  begin
    if t ~ '^\d{1,2}/\d{1,2}/\d{4}' then                                   -- 10/26/2026 11:26:18 or 26/10/2026 11:26:18
      fmt := case when month_first then 'MM/DD/YYYY' else 'DD/MM/YYYY' end
          || case when t ~ ':\d{2}:\d{2}' then ' HH24:MI:SS' when t ~ ':' then ' HH24:MI' else '' end;
      return to_timestamp(t, fmt)
             at time zone current_setting('TimeZone') at time zone 'Asia/Kolkata';   -- the clock time in the sheet is India time
    end if;
    return (t::timestamp at time zone 'Asia/Kolkata');                      -- 2026-11-25 14:05:09 and similar
  exception when others then return null;
  end;
end $$;

with src0 as (
  select (select jsonb_object_agg(regexp_replace(lower(k), '[^a-z0-9]', '', 'g'), v)
          from jsonb_each_text(to_jsonb(s)) as e(k, v)) as j,
         to_jsonb(s) as raw
  from public.sheet_contact_csv s
),
dates as (   -- month first if some date has a second number above 12 (10/26/2026), day first if some has a first number above 12
  select coalesce(bool_or(split_part(d, '/', 2)::int > 12), false) as m_first, coalesce(bool_or(split_part(d, '/', 1)::int > 12), false) as d_first
  from (select substring(btrim(coalesce(j->>'receivedat', j->>'receivedatist', '')) from '^(\d{1,2}/\d{1,2})/\d{4}') as d from src0) x where d is not null
),
src as (
  -- every CSV row as "normalised header -> value" (headers lower-cased, spaces and symbols removed)
  select j, raw, (select m_first or not d_first from dates) as month_first from src0
),
rows as (
  select j, raw,
         pg_temp.sheet_date(coalesce(j->>'receivedat', j->>'receivedatist'), month_first) as received,
         nullif(btrim(coalesce(j->>'name', '')), '') as name,
         nullif(regexp_replace(btrim(coalesce(j->>'phone', '')), '^''', ''), '') as phone,
         nullif(btrim(coalesce(j->>'email', '')), '') as email
  from src
)
insert into public.contact_enquiries
  (received_at, form, name, phone, country, email, business, city, service, message, page, submitted_at_ist, consent, status, extra, imported_from, import_key)
select
  coalesce(received, now()),
  'Contact Enquiries',
  left(name, 200), left(phone, 40), left(nullif(j->>'country', ''), 100), left(email, 200),
  left(nullif(j->>'business', ''), 300), left(nullif(j->>'city', ''), 120),
  left(nullif(coalesce(j->>'interestedin', j->>'service'), ''), 300),
  left(nullif(j->>'message', ''), 5000), left(nullif(j->>'page', ''), 120),
  left(nullif(coalesce(j->>'submittedatist', j->>'submittedat'), ''), 60),
  left(nullif(j->>'consent', ''), 300),
  coalesce(nullif(btrim(coalesce(j->>'status', '')), ''), 'New'),
  -- the other Sheet columns (Confirmation sent, Reminder sent, Demo booked ...) and any date that could not be read
  (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each_text(raw) as e(k, v)
     where v is not null and v <> ''
       and regexp_replace(lower(k), '[^a-z0-9]', '', 'g') not in
           ('receivedat','receivedatist','name','phone','country','email','business','city','interestedin','service','message','page','submittedatist','submittedat','consent','status','id'))
   || case when received is null and coalesce(j->>'receivedat', '') <> '' then jsonb_build_object('Received at (as in the sheet)', j->>'receivedat') else '{}'::jsonb end,
  'google_sheet',
  md5('Contact Enquiries|' || coalesce(j->>'receivedat', '') || '|' || coalesce(regexp_replace(phone, '\D', '', 'g'), '') || '|' || lower(coalesce(email, '')) || '|' || lower(coalesce(name, '')))
from rows
where coalesce(name, phone, email) is not null
on conflict (import_key) do nothing;

-- how many old enquiries are now in Supabase
select count(*) as copied_from_sheet from public.contact_enquiries where imported_from = 'google_sheet';
