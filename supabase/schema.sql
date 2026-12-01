-- Skema Database Loka Hikmah (Supabase PostgreSQL)
-- Mengacu pada Blueprint PRD Bagian 4 (Tabel Utama & Row Level Security)

create extension if not exists "pgcrypto";

create type public.user_role as enum ('user', 'admin');
create type public.source_type as enum ('archive', 'community');
create type public.quote_status as enum ('published', 'hidden');
create type public.report_status as enum ('pending', 'resolved', 'dismissed');

-- 1. profiles (terhubung dengan auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text not null,
  avatar_url text,
  bio text default '',
  role public.user_role not null default 'user',
  created_at timestamptz not null default now()
);

-- 2. figures (Arsip Tokoh Filsuf & Ilmuwan)
create table if not exists public.figures (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  era text not null,
  lifespan text not null,
  field text not null,
  short_bio text not null,
  portrait_url text
);

-- 3. quotes (Inti Konten)
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  content text not null check (char_length(content) between 10 and 500),
  source_type public.source_type not null default 'community',
  figure_id uuid references public.figures(id) on delete set null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  source_reference text,
  status public.quote_status not null default 'published',
  likes_count int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists quotes_fts_idx
  on public.quotes using gin (to_tsvector('indonesian', content));

-- 4. tags & quote_tags
create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null
);

create table if not exists public.quote_tags (
  quote_id uuid not null references public.quotes(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (quote_id, tag_id)
);

-- 5. likes & bookmarks
create table if not exists public.likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  quote_id uuid not null references public.quotes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, quote_id)
);

create table if not exists public.bookmarks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  quote_id uuid not null references public.quotes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, quote_id)
);

-- 6. reports (Moderasi)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  status public.report_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.figures enable row level security;
alter table public.quotes enable row level security;
alter table public.tags enable row level security;
alter table public.quote_tags enable row level security;
alter table public.likes enable row level security;
alter table public.bookmarks enable row level security;
alter table public.reports enable row level security;

create policy "Publik dapat membaca profil"
  on public.profiles for select using (true);

create policy "Pengguna mengubah profil sendiri"
  on public.profiles for update using (auth.uid() = id);

create policy "Publik dapat membaca tokoh"
  on public.figures for select using (true);

create policy "Admin mengelola tokoh"
  on public.figures for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Publik membaca kutipan published"
  on public.quotes for select
  using (status = 'published' or auth.uid() = user_id or exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  ));

create policy "Pengguna terautentikasi membuat kutipan komunitas"
  on public.quotes for insert
  with check (auth.uid() = user_id and source_type = 'community');

create policy "Pemilik atau admin mengubah kutipan"
  on public.quotes for update
  using (auth.uid() = user_id or exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  ));

create policy "Pemilik atau admin menghapus kutipan"
  on public.quotes for delete
  using (auth.uid() = user_id or exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  ));

create policy "Pengguna mengelola like sendiri"
  on public.likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Pengguna mengelola bookmark sendiri"
  on public.bookmarks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Pengguna mengirim laporan"
  on public.reports for insert with check (auth.uid() = reporter_id);

create policy "Admin membaca dan memproses laporan"
  on public.reports for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
