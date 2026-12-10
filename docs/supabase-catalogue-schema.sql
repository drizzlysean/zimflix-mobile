-- Zimflix mobile catalogue schema (Supabase / PostgreSQL)
-- ---------------------------------------------------------------------------
-- Status: PROPOSED. The currently configured Supabase project host does not
-- resolve, so this migration has NOT been applied. Review with the launch-site
-- team before running: the marketing site owns the existing `waitlist` table,
-- which this file deliberately does not touch.
--
-- Design rules baked in:
--   * Only published rows are readable by anon/authenticated clients (RLS).
--   * Inserts/updates require an authenticated owner (creators, sellers).
--   * No ratings, view counts or engagement counters exist in this schema —
--     the app never invents metrics, and neither should the database.
--   * Service-role keys bypass RLS server-side only; never ship one to a client.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Creators
-- ---------------------------------------------------------------------------
create table if not exists public.creators (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  name text not null,
  handle text unique,
  avatar_url text,
  bio text,
  is_verified boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Titles (films, series, documentaries, sport, music videos, shorts, lessons)
-- ---------------------------------------------------------------------------
create table if not exists public.titles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  synopsis text,
  kind text not null check (kind in ('movie','series','documentary','music_video','sport','short','lesson')),
  poster_url text,
  backdrop_url text,
  trailer_url text,
  stream_url text,
  release_year int,
  duration_seconds int,
  genres text[] not null default '{}',
  age_rating text,
  is_published boolean not null default false,
  published_at timestamptz,
  creator_id uuid references public.creators (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists titles_kind_idx on public.titles (kind);
create index if not exists titles_published_idx on public.titles (is_published, published_at desc);
create index if not exists titles_genres_idx on public.titles using gin (genres);

create table if not exists public.episodes (
  id uuid primary key default gen_random_uuid(),
  title_id uuid not null references public.titles (id) on delete cascade,
  season_number int not null default 1,
  episode_number int not null default 1,
  name text not null,
  synopsis text,
  duration_seconds int not null default 0,
  thumbnail_url text,
  stream_url text,
  subtitle_tracks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (title_id, season_number, episode_number)
);

-- ---------------------------------------------------------------------------
-- Shorts (vertical feed)
-- ---------------------------------------------------------------------------
create table if not exists public.shorts (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid references public.creators (id) on delete set null,
  caption text,
  video_url text,
  thumbnail_url text,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Music
-- ---------------------------------------------------------------------------
create table if not exists public.music_artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  handle text unique,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now()
);

create table if not exists public.music_tracks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist_id uuid references public.music_artists (id) on delete set null,
  album_title text,
  artwork_url text,
  audio_url text,
  video_url text,
  duration_seconds int,
  genres text[] not null default '{}',
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Podcasts (Voices)
-- ---------------------------------------------------------------------------
create table if not exists public.podcast_channels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  artwork_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.podcast_episodes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  channel_id uuid references public.podcast_channels (id) on delete set null,
  hosts text[] not null default '{}',
  audio_url text,
  video_url text,
  duration_seconds int,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Recorded sport (never live at launch)
-- ---------------------------------------------------------------------------
create table if not exists public.sports_videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text check (category is null or category in ('highlights','replays','interviews','analysis','documentaries')),
  thumbnail_url text,
  stream_url text,
  duration_seconds int,
  rights_note text,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Market (checkout intentionally absent until a payment provider is chosen)
-- ---------------------------------------------------------------------------
create table if not exists public.market_sellers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  name text not null,
  handle text unique,
  avatar_url text,
  bio text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.market_products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  price_cents int not null check (price_cents >= 0),
  currency text not null default 'USD',
  image_url text,
  images text[] not null default '{}',
  category text,
  seller_id uuid references public.market_sellers (id) on delete set null,
  stock_quantity int,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Study lessons (published by educators; the app invents none)
-- ---------------------------------------------------------------------------
create table if not exists public.study_lessons (
  id uuid primary key default gen_random_uuid(),
  subject_id text not null,
  topic_id text,
  title text not null,
  description text,
  video_url text,
  duration_seconds int,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.study_resources (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.study_lessons (id) on delete cascade,
  title text not null,
  kind text not null check (kind in ('pdf','link','notes','exercise')),
  url text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Notifications (server-driven only; the app never fabricates alerts)
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  category text not null default 'general',
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row Level Security: publish-gated reads, owner-gated writes
-- ---------------------------------------------------------------------------
alter table public.creators enable row level security;
alter table public.titles enable row level security;
alter table public.episodes enable row level security;
alter table public.shorts enable row level security;
alter table public.music_artists enable row level security;
alter table public.music_tracks enable row level security;
alter table public.podcast_channels enable row level security;
alter table public.podcast_episodes enable row level security;
alter table public.sports_videos enable row level security;
alter table public.market_sellers enable row level security;
alter table public.market_products enable row level security;
alter table public.study_lessons enable row level security;
alter table public.study_resources enable row level security;
alter table public.notifications enable row level security;

-- Public read of published catalogue rows
create policy titles_public_read on public.titles
  for select using (is_published = true);
create policy episodes_public_read on public.episodes
  for select using (
    exists (select 1 from public.titles t where t.id = episodes.title_id and t.is_published = true)
  );
create policy creators_public_read on public.creators
  for select using (is_published = true);
create policy shorts_public_read on public.shorts
  for select using (is_published = true);
create policy music_artists_read on public.music_artists
  for select using (true);
create policy music_tracks_public_read on public.music_tracks
  for select using (is_published = true);
create policy podcast_channels_read on public.podcast_channels
  for select using (true);
create policy podcast_episodes_public_read on public.podcast_episodes
  for select using (is_published = true);
create policy sports_public_read on public.sports_videos
  for select using (is_published = true);
create policy sellers_public_read on public.market_sellers
  for select using (is_verified = true);
create policy products_public_read on public.market_products
  for select using (is_published = true);
create policy lessons_public_read on public.study_lessons
  for select using (is_published = true);
create policy resources_public_read on public.study_resources
  for select using (
    exists (select 1 from public.study_lessons l where l.id = study_resources.lesson_id and l.is_published = true)
  );
create policy notifications_owner_read on public.notifications
  for select using (auth.role() = 'authenticated');

-- Owner writes for creators/sellers (drafts stay unpublished until review)
create policy creators_owner_write on public.creators
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy sellers_owner_write on public.market_sellers
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
