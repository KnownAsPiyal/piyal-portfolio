-- Run this once in Supabase > SQL Editor. It is safe to re-run: it drops nothing.

create extension if not exists pgcrypto;

-- Who may use /admin. Add your login email after running this file:
--   insert into public.admins (email) values ('you@example.com');
create table if not exists public.admins (
  email text primary key
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- One row of site-wide text
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  name text not null default 'Your name',
  role text not null default '',
  status_line text not null default 'Available for new work',
  available boolean not null default true,
  headline text not null default '',
  intro text not null default '',
  about text not null default '',
  email text not null default '',
  location text not null default '',
  resume_url text not null default '',
  skills text[] not null default '{}',
  stats jsonb not null default '[]'::jsonb,    -- [{ "value": "4", "label": "Years in practice" }]
  socials jsonb not null default '[]'::jsonb,  -- [{ "label": "GitHub", "url": "https://..." }]
  availability text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  kind text not null default 'client' check (kind in ('client', 'personal')),
  client text not null default '',
  client_label text not null default '',      -- shown instead of the name when hide_client is on
  hide_client boolean not null default false,
  status text not null default '',
  period text not null default '',
  role text not null default '',
  team text not null default '',
  stack text[] not null default '{}',
  summary text not null default '',
  problem text not null default '',
  approach text not null default '',
  built text[] not null default '{}',         -- what you delivered yourself
  advised text[] not null default '{}',       -- what you only advised on
  planned text[] not null default '{}',       -- planned or not launched
  outcome text not null default '',
  metrics text[] not null default '{}',
  live_url text not null default '',
  repo_url text not null default '',
  featured boolean not null default false,
  published boolean not null default false,
  sort_order int not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  role text not null default '',
  period text not null default '',
  location text not null default '',
  bullets text[] not null default '{}',
  sort_order int not null default 100
);

alter table public.admins enable row level security;
alter table public.settings enable row level security;
alter table public.projects enable row level security;
alter table public.experience enable row level security;

-- admins: nobody reads or writes through the API (manage it in the SQL editor)
drop policy if exists "admins self read" on public.admins;
create policy "admins self read" on public.admins for select using (public.is_admin());

drop policy if exists "settings public read" on public.settings;
create policy "settings public read" on public.settings for select using (true);
drop policy if exists "settings admin write" on public.settings;
create policy "settings admin write" on public.settings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "projects public read" on public.projects;
create policy "projects public read" on public.projects for select using (published or public.is_admin());
drop policy if exists "projects admin write" on public.projects;
create policy "projects admin write" on public.projects for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "experience public read" on public.experience;
create policy "experience public read" on public.experience for select using (true);
drop policy if exists "experience admin write" on public.experience;
create policy "experience admin write" on public.experience for all using (public.is_admin()) with check (public.is_admin());

-- Tiny table the daily cron pings so the free project stays active
create table if not exists public.automation_keepalive (
  id int primary key
);
insert into public.automation_keepalive (id) values (1) on conflict (id) do nothing;
alter table public.automation_keepalive enable row level security;
grant select on public.automation_keepalive to anon;
drop policy if exists "keepalive_read" on public.automation_keepalive;
create policy "keepalive_read" on public.automation_keepalive for select to anon using (id = 1);

-- Month ranges picked in the admin (end_date null = ongoing); period holds the display text built from them
alter table public.experience add column if not exists start_date date;
alter table public.experience add column if not exists end_date date;
alter table public.projects add column if not exists start_date date;
alter table public.projects add column if not exists end_date date;

-- Contact banner text, edited in Admin > Settings
alter table public.settings add column if not exists banner text not null default '';

-- Recommendations from people you worked with
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  name text not null,
  role text not null default '',       -- their role and company
  relation text not null default '',   -- e.g. "Managed me at Bevy Commerce"
  url text not null default '',        -- link to the original, e.g. LinkedIn
  sort_order int not null default 100
);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null default '',
  issued text not null default '',     -- free text, e.g. "Mar 2025"
  url text not null default '',
  sort_order int not null default 100
);

-- Articles and posts published elsewhere (LinkedIn, Medium, dev.to)
create table if not exists public.writing (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  url text not null,
  source text not null default '',
  published_on date,
  summary text not null default '',
  tags text[] not null default '{}'
);

-- Contact form inbox: anyone may send, only admins may read
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  body text not null,
  created_at timestamptz not null default now()
);

alter table public.testimonials enable row level security;
alter table public.certifications enable row level security;
alter table public.writing enable row level security;
alter table public.messages enable row level security;

drop policy if exists "testimonials public read" on public.testimonials;
create policy "testimonials public read" on public.testimonials for select using (true);
drop policy if exists "testimonials admin write" on public.testimonials;
create policy "testimonials admin write" on public.testimonials for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "certifications public read" on public.certifications;
create policy "certifications public read" on public.certifications for select using (true);
drop policy if exists "certifications admin write" on public.certifications;
create policy "certifications admin write" on public.certifications for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "writing public read" on public.writing;
create policy "writing public read" on public.writing for select using (true);
drop policy if exists "writing admin write" on public.writing;
create policy "writing admin write" on public.writing for all using (public.is_admin()) with check (public.is_admin());

-- Size limits are enforced here too, so the API can't be used to dump huge rows
drop policy if exists "messages anyone send" on public.messages;
create policy "messages anyone send" on public.messages for insert with check (
  char_length(name) between 1 and 200
  and char_length(email) between 3 and 320
  and char_length(body) between 1 and 5000
);
drop policy if exists "messages admin manage" on public.messages;
create policy "messages admin manage" on public.messages for all using (public.is_admin()) with check (public.is_admin());

-- Public file storage for the CV. Anyone can download; only admins can upload, replace or delete
insert into storage.buckets (id, name, public) values ('files', 'files', true) on conflict (id) do nothing;
drop policy if exists "files admin read" on storage.objects;
create policy "files admin read" on storage.objects for select to authenticated using (bucket_id = 'files' and public.is_admin());
drop policy if exists "files admin upload" on storage.objects;
create policy "files admin upload" on storage.objects for insert to authenticated with check (bucket_id = 'files' and public.is_admin());
drop policy if exists "files admin delete" on storage.objects;
create policy "files admin delete" on storage.objects for delete to authenticated using (bucket_id = 'files' and public.is_admin());

-- Newer Supabase projects don't auto-grant API access; RLS policies above still decide what each role can do
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant insert on public.messages to anon;
