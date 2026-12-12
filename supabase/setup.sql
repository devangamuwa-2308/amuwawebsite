-- =====================================================================
-- Amuwa website forms -> Supabase (main record). Google Sheet stays as a backup copy.
-- Run once in Supabase: SQL Editor > New query > paste all of this > Run.
-- Safe to run again: it only creates what is missing.
--
-- What it makes
--   Tables : contact_enquiries, job_applications, business_partners, newsletter_subscribers
--   Storage: a private bucket "cvs" for CV files (PDF, DOC, DOCX, up to 5 MB)
--   Rules  : website visitors can ADD rows and upload a CV, but can never read, change or delete anything.
--            You see everything in the Supabase dashboard (Table Editor and Storage).
-- =====================================================================

-- ---------- 1. Contact enquiries (contact form, demo pop-up, free audit, website chat call-backs) ----------
create table if not exists public.contact_enquiries (
  id             uuid primary key default gen_random_uuid(),
  received_at    timestamptz not null default now(),
  form           text,                          -- "Contact Enquiries" or the older "Website Leads"
  name           text,
  phone          text,
  country        text,
  email          text,
  business       text,
  city           text,
  service        text,                          -- "Interested in"
  message        text,
  page           text,                          -- which page the form was sent from
  submitted_at_ist text,                        -- time shown to the visitor (India time)
  consent        text,
  status         text not null default 'New',   -- New, Contacted, Converted, Not interested
  extra          jsonb not null default '{}'::jsonb,   -- any other fields the form sends later
  submission_id  text unique,                   -- stops double rows when a visitor taps twice
  imported_from  text,                          -- "google_sheet" for rows copied from the old sheet
  import_key     text unique,                   -- stops double rows when the import is run again
  constraint ce_sizes check (
    coalesce(char_length(name),0) <= 200 and coalesce(char_length(phone),0) <= 40 and coalesce(char_length(email),0) <= 200 and
    coalesce(char_length(message),0) <= 5000 and coalesce(char_length(service),0) <= 300 and coalesce(char_length(business),0) <= 300)
);

-- ---------- 2. Job applications ("Upload your CV" / Join our team) ----------
create table if not exists public.job_applications (
  id             uuid primary key default gen_random_uuid(),
  received_at    timestamptz not null default now(),
  name           text,
  email          text,
  phone          text,
  applying_as    text,
  role           text,
  college        text,                          -- college or company
  message        text,
  cv_path        text,                          -- file inside the "cvs" storage bucket
  cv_name        text,                          -- original file name
  cv_type        text,
  cv_drive_url   text,                          -- Google Drive link (older applications)
  page           text,
  status         text not null default 'New',   -- New, Shortlisted, Interview, Hired, Not selected
  extra          jsonb not null default '{}'::jsonb,
  submission_id  text unique,
  imported_from  text,
  import_key     text unique,
  constraint ja_sizes check (
    coalesce(char_length(name),0) <= 200 and coalesce(char_length(email),0) <= 200 and coalesce(char_length(phone),0) <= 40 and
    coalesce(char_length(message),0) <= 5000 and coalesce(char_length(cv_path),0) <= 300)
);

-- ---------- 3. Business partner enquiries ("Join Us as a Business Partner") ----------
create table if not exists public.business_partners (
  id             uuid primary key default gen_random_uuid(),
  received_at    timestamptz not null default now(),
  name           text,
  phone          text,
  email          text,
  whatsapp       text,
  location       text,
  partnership    text,                          -- partnership type
  contact_pref   text,
  country        text,
  service        text,
  source         text,
  page           text,
  submitted_at_ist text,
  consent        text,
  status         text not null default 'New',
  extra          jsonb not null default '{}'::jsonb,
  submission_id  text unique,
  imported_from  text,
  import_key     text unique,
  constraint bp_sizes check (
    coalesce(char_length(name),0) <= 200 and coalesce(char_length(phone),0) <= 40 and coalesce(char_length(email),0) <= 200 and
    coalesce(char_length(location),0) <= 200 and coalesce(char_length(partnership),0) <= 200)
);

-- ---------- 4. Newsletter subscribers (one row per email) ----------
create table if not exists public.newsletter_subscribers (
  id             uuid primary key default gen_random_uuid(),
  received_at    timestamptz not null default now(),
  email          text not null unique,
  page           text,
  consent        text,
  topic          text,
  imported_from  text,
  constraint ns_sizes check (char_length(email) <= 200)
);

-- ---------- If a table with one of these names was already there (an earlier setup), add whatever it is missing ----------
alter table public.contact_enquiries
  add column if not exists received_at timestamptz not null default now(), add column if not exists form text, add column if not exists name text,
  add column if not exists phone text, add column if not exists country text, add column if not exists email text, add column if not exists business text,
  add column if not exists city text, add column if not exists service text, add column if not exists message text, add column if not exists page text,
  add column if not exists submitted_at_ist text, add column if not exists consent text, add column if not exists status text not null default 'New',
  add column if not exists extra jsonb not null default '{}'::jsonb, add column if not exists submission_id text,
  add column if not exists imported_from text, add column if not exists import_key text;
alter table public.job_applications
  add column if not exists received_at timestamptz not null default now(), add column if not exists name text, add column if not exists email text,
  add column if not exists phone text, add column if not exists applying_as text, add column if not exists role text, add column if not exists college text,
  add column if not exists message text, add column if not exists cv_path text, add column if not exists cv_name text, add column if not exists cv_type text,
  add column if not exists cv_drive_url text, add column if not exists page text, add column if not exists status text not null default 'New',
  add column if not exists extra jsonb not null default '{}'::jsonb, add column if not exists submission_id text,
  add column if not exists imported_from text, add column if not exists import_key text;
alter table public.business_partners
  add column if not exists received_at timestamptz not null default now(), add column if not exists name text, add column if not exists phone text,
  add column if not exists email text, add column if not exists whatsapp text, add column if not exists location text, add column if not exists partnership text,
  add column if not exists contact_pref text, add column if not exists country text, add column if not exists service text, add column if not exists source text,
  add column if not exists page text, add column if not exists submitted_at_ist text, add column if not exists consent text,
  add column if not exists status text not null default 'New', add column if not exists extra jsonb not null default '{}'::jsonb,
  add column if not exists submission_id text, add column if not exists imported_from text, add column if not exists import_key text;
alter table public.newsletter_subscribers
  add column if not exists received_at timestamptz not null default now(), add column if not exists email text, add column if not exists page text,
  add column if not exists consent text, add column if not exists topic text, add column if not exists imported_from text;

-- the duplicate checks need these to be unique (already true for new tables; added for older ones).
-- If an older table already holds the same value twice, that one rule is skipped with a notice: nothing is deleted.
do $$
declare r record;
begin
  for r in select * from (values
    ('contact_enquiries','submission_id'), ('contact_enquiries','import_key'),
    ('job_applications','submission_id'),  ('job_applications','import_key'),
    ('business_partners','submission_id'), ('business_partners','import_key'),
    ('newsletter_subscribers','email')) as t(tbl, col)
  loop
    begin
      execute format('create unique index if not exists %I on public.%I (%I)', r.tbl || '_' || r.col || '_uq', r.tbl, r.col);
    exception when unique_violation then
      raise notice 'Skipped: %.% already has repeated values, so repeats are not blocked there.', r.tbl, r.col;
    end;
  end loop;
end $$;

create index if not exists contact_enquiries_received_idx on public.contact_enquiries (received_at desc);
create index if not exists job_applications_received_idx  on public.job_applications (received_at desc);
create index if not exists business_partners_received_idx on public.business_partners (received_at desc);

-- ---------- 5. Security: visitors may only ADD rows ----------
alter table public.contact_enquiries      enable row level security;
alter table public.job_applications       enable row level security;
alter table public.business_partners      enable row level security;
alter table public.newsletter_subscribers enable row level security;

revoke all on public.contact_enquiries, public.job_applications, public.business_partners, public.newsletter_subscribers from anon, authenticated;
grant insert on public.contact_enquiries, public.job_applications, public.business_partners, public.newsletter_subscribers to anon;
-- No read access at all for visitors. If a visitor taps Send twice, the second copy has the same submission_id
-- (or the same newsletter email) and is simply rejected as a duplicate; the website treats that as "already saved".
revoke select on public.contact_enquiries, public.job_applications, public.business_partners, public.newsletter_subscribers from anon;
-- older tables may number their rows with a counter (sequence): visitors may use it, nothing more
grant usage on all sequences in schema public to anon, service_role;
-- the import (Google Script, secret key) and the dashboard may do everything
grant all on public.contact_enquiries, public.job_applications, public.business_partners, public.newsletter_subscribers to service_role;

drop policy if exists "website can add enquiries" on public.contact_enquiries;
create policy "website can add enquiries" on public.contact_enquiries for insert to anon
  with check (status = 'New' and imported_from is null and import_key is null);

drop policy if exists "website can add applications" on public.job_applications;
create policy "website can add applications" on public.job_applications for insert to anon
  with check (status = 'New' and imported_from is null and import_key is null and cv_drive_url is null
              and (cv_path is null or cv_path like 'web/%'));

drop policy if exists "website can add partners" on public.business_partners;
create policy "website can add partners" on public.business_partners for insert to anon
  with check (status = 'New' and imported_from is null and import_key is null);

drop policy if exists "website can add subscribers" on public.newsletter_subscribers;
create policy "website can add subscribers" on public.newsletter_subscribers for insert to anon
  with check (imported_from is null);

-- ---------- 6. CV files: private bucket, visitors may only upload ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cvs', 'cvs', false, 5242880,
        array['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "website can upload CVs" on storage.objects;
create policy "website can upload CVs" on storage.objects for insert to anon
  with check (bucket_id = 'cvs' and name like 'web/%');
-- No select, update or delete policy: nobody can download or remove a CV from the website.
-- You open CVs in the dashboard: Storage > cvs.
