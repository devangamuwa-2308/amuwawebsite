-- =====================================================================
-- Amuwa admin: blogs, newsletters, documentation and case studies
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to run again.
--
--   posts                  : everything written or uploaded in the admin panel (admins only)
--   posts bucket           : cover photos, photos inside posts and PDFs (public to view, admins upload)
--   newsletter_subscribers : gets an unsubscribe token and an "unsubscribed" date
--   newsletter_deliveries  : who has already received which newsletter (so nobody gets it twice)
--
-- Website visitors never read these tables: published posts become real pages on the website
-- (the "posts" Edge Function writes them to GitHub), so nothing here is public except the files.
-- =====================================================================

create table if not exists public.posts (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null check (kind in ('blog','newsletter','docs','case')),
  title         text not null check (char_length(title) between 3 and 140),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  category      text check (char_length(category) <= 40),
  summary       text check (char_length(summary) <= 300),
  cover_url     text check (char_length(cover_url) <= 500),
  body_html     text check (char_length(body_html) <= 300000),
  pdf_url       text check (char_length(pdf_url) <= 500),
  pdf_name      text check (char_length(pdf_name) <= 120),
  author_name   text check (char_length(author_name) <= 80),
  author_role   text check (char_length(author_role) <= 120),
  status        text not null default 'draft' check (status in ('draft','published')),
  page_path     text,                       -- e.g. blog-my-post.html, set when published
  published_at  timestamptz,
  published_sha text,                       -- the GitHub commit that put it live
  dirty         boolean not null default true,   -- edited since it was last published
  emailed_at    timestamptz,                -- newsletter: when sending to subscribers finished
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  updated_by    text
);

create or replace function public.posts_touch() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  new.updated_by := coalesce(auth.jwt() ->> 'email', new.updated_by);
  -- any change to the content marks it "changes not published yet"; the Edge Function clears it
  if tg_op = 'UPDATE' and auth.role() <> 'service_role' and
     (new.title, new.slug, new.category, new.summary, new.cover_url, new.body_html, new.pdf_url, new.pdf_name, new.author_name, new.author_role, new.kind)
     is distinct from
     (old.title, old.slug, old.category, old.summary, old.cover_url, old.body_html, old.pdf_url, old.pdf_name, old.author_name, old.author_role, old.kind) then
    new.dirty := true;
  end if;
  -- only the Edge Function may mark a post published (so the page and the database always agree)
  if auth.role() <> 'service_role' then
    if tg_op = 'INSERT' then
      new.status := 'draft'; new.page_path := null; new.published_at := null; new.published_sha := null; new.emailed_at := null;
    else
      new.status := old.status; new.page_path := old.page_path; new.published_at := old.published_at;
      new.published_sha := old.published_sha; new.emailed_at := old.emailed_at;
      if old.status = 'published' and (new.slug is distinct from old.slug or new.kind is distinct from old.kind) then
        raise exception 'Unpublish this post before changing its web address or type.';
      end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before insert or update on public.posts for each row execute function public.posts_touch();

alter table public.posts enable row level security;
revoke all on public.posts from anon, authenticated;
grant select, insert, update, delete on public.posts to authenticated;
drop policy if exists "admins read posts"   on public.posts;
drop policy if exists "admins add posts"    on public.posts;
drop policy if exists "admins change posts" on public.posts;
drop policy if exists "admins delete posts" on public.posts;
create policy "admins read posts"   on public.posts for select to authenticated using (public.is_admin());
create policy "admins add posts"    on public.posts for insert to authenticated with check (public.is_admin());
create policy "admins change posts" on public.posts for update to authenticated using (public.is_admin()) with check (public.is_admin());
-- a published post must be unpublished first (the admin panel does this for you), so its page is removed too
create policy "admins delete posts" on public.posts for delete to authenticated using (public.is_admin() and status = 'draft');

-- ---------- files: public to view, 25 MB, photos and PDFs only ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('posts', 'posts', true, 26214400, array['image/webp','image/jpeg','image/png','application/pdf'])
on conflict (id) do update set public = true, file_size_limit = 26214400,
  allowed_mime_types = array['image/webp','image/jpeg','image/png','application/pdf'];

drop policy if exists "admin uploads post files" on storage.objects;
create policy "admin uploads post files" on storage.objects for insert to authenticated
  with check (bucket_id = 'posts' and public.is_admin()
    and name ~ '^(img/[0-9]{4}/[0-9]{2}/[a-z0-9-]{8,70}\.(webp|jpg|png)|pdf/[0-9]{4}/[0-9]{2}/[a-z0-9-]{8,90}\.pdf)$');
drop policy if exists "admin lists post files" on storage.objects;
create policy "admin lists post files" on storage.objects for select to authenticated
  using (bucket_id = 'posts' and public.is_admin());
drop policy if exists "admin deletes post files" on storage.objects;
create policy "admin deletes post files" on storage.objects for delete to authenticated
  using (bucket_id = 'posts' and public.is_admin());

-- ---------- newsletter: unsubscribe, and who already got which issue ----------
alter table public.newsletter_subscribers
  add column if not exists unsub_token uuid not null default gen_random_uuid(),
  add column if not exists unsubscribed_at timestamptz;
create unique index if not exists newsletter_subscribers_unsub_token_uq on public.newsletter_subscribers (unsub_token);

create table if not exists public.newsletter_deliveries (
  post_id       uuid not null references public.posts(id) on delete cascade,
  subscriber_id uuid not null references public.newsletter_subscribers(id) on delete cascade,
  sent_at       timestamptz not null default now(),
  test          boolean not null default false,
  primary key (post_id, subscriber_id)
);
alter table public.newsletter_deliveries enable row level security;
revoke all on public.newsletter_deliveries from anon, authenticated;
grant select on public.newsletter_deliveries to authenticated;
drop policy if exists "admins read deliveries" on public.newsletter_deliveries;
create policy "admins read deliveries" on public.newsletter_deliveries for select to authenticated using (public.is_admin());
