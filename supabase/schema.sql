-- ============================================================================
-- RINGRAM — Supabase PostgreSQL Schema, RLS Policies, Triggers & Storage
-- Run this script in the Supabase Dashboard -> SQL Editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. PROFILES ----------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text not null unique check (char_length(handle) between 2 and 32),
  name text not null check (char_length(name) between 1 and 80),
  role text not null default 'Digital Creator',
  bio text not null default '',
  avatar_url text,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are publicly viewable"
  on public.profiles for select
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Trigger to keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile when a user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_handle text;
  clean_handle text;
  display_name text;
begin
  raw_handle := coalesce(
    new.raw_user_meta_data ->> 'handle',
    split_part(coalesce(new.email, 'user'), '@', 1)
  );
  clean_handle := regexp_replace(lower(raw_handle), '[^a-z0-9._]', '', 'g');
  if char_length(clean_handle) < 2 then
    clean_handle := 'ringer';
  end if;

  -- Ensure uniqueness if handle already exists
  if exists (select 1 from public.profiles where handle = clean_handle) then
    clean_handle := left(clean_handle, 24) || '_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;

  display_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    clean_handle
  );

  insert into public.profiles (id, handle, name, avatar_url)
  values (
    new.id,
    clean_handle,
    display_name,
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. POSTS -------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  caption text not null default '',
  location text not null default '',
  category text not null default 'Cyber Couture'
    check (category in ('Cyber Couture', '3D Art', 'Night Tokyo', 'Synthwave')),
  aspect text not null default '4/5' check (aspect in ('4/5', '1/1')),
  media_urls text[] not null default '{}' check (coalesce(array_length(media_urls, 1), 0) >= 1),
  audio_track text,
  hashtags text[] not null default '{}',
  tagged_creators text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists posts_user_id_idx on public.posts (user_id);
create index if not exists posts_created_at_idx on public.posts (created_at desc);

alter table public.posts enable row level security;

create policy "Posts are publicly readable"
  on public.posts for select
  using (true);

create policy "Authenticated users can create posts as themselves"
  on public.posts for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own posts"
  on public.posts for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own posts"
  on public.posts for delete
  to authenticated
  using (auth.uid() = user_id);

-- 3. REELS -------------------------------------------------------------------
create table if not exists public.reels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  video_url text,
  poster_url text,
  caption text not null default '',
  hashtags text[] not null default '{}',
  audio_title text not null default 'Original Audio',
  audio_cover_url text,
  remixes_count integer not null default 0 check (remixes_count >= 0),
  created_at timestamptz not null default now(),
  check (video_url is not null or poster_url is not null)
);

create index if not exists reels_user_id_idx on public.reels (user_id);
create index if not exists reels_created_at_idx on public.reels (created_at desc);

alter table public.reels enable row level security;

create policy "Reels are publicly readable"
  on public.reels for select
  using (true);

create policy "Authenticated users can create reels as themselves"
  on public.reels for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own reels"
  on public.reels for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own reels"
  on public.reels for delete
  to authenticated
  using (auth.uid() = user_id);

-- Safe RPC for authenticated users to increment remix count without opening reels UPDATE
create or replace function public.increment_reel_remix(target_reel_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  update public.reels
  set remixes_count = remixes_count + 1
  where id = target_reel_id
  returning remixes_count into new_count;

  return coalesce(new_count, 0);
end;
$$;

-- 4. STORIES -----------------------------------------------------------------
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  media_url text not null,
  caption text not null default '',
  audio_track text,
  is_live boolean not null default false,
  expires_at timestamptz not null default (now() + interval '24 hours'),
  created_at timestamptz not null default now()
);

create index if not exists stories_expires_at_idx on public.stories (expires_at desc);

alter table public.stories enable row level security;

create policy "Active stories are publicly readable"
  on public.stories for select
  using (expires_at > now());

create policy "Authenticated users can create stories as themselves"
  on public.stories for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete their own stories"
  on public.stories for delete
  to authenticated
  using (auth.uid() = user_id);

-- 5. LIKES (Posts & Reels) ---------------------------------------------------
create table if not exists public.likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid references public.posts (id) on delete cascade,
  reel_id uuid references public.reels (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (
    (post_id is not null and reel_id is null) or
    (post_id is null and reel_id is not null)
  )
);

create unique index if not exists likes_user_post_unique
  on public.likes (user_id, post_id)
  where post_id is not null;

create unique index if not exists likes_user_reel_unique
  on public.likes (user_id, reel_id)
  where reel_id is not null;

alter table public.likes enable row level security;

create policy "Likes are publicly readable"
  on public.likes for select
  using (true);

create policy "Authenticated users can insert their own likes"
  on public.likes for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can remove their own likes"
  on public.likes for delete
  to authenticated
  using (auth.uid() = user_id);

-- 6. COMMENTS (Posts & Reels) ------------------------------------------------
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid references public.posts (id) on delete cascade,
  reel_id uuid references public.reels (id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now(),
  check (
    (post_id is not null and reel_id is null) or
    (post_id is null and reel_id is not null)
  )
);

create index if not exists comments_post_id_idx on public.comments (post_id, created_at asc);
create index if not exists comments_reel_id_idx on public.comments (reel_id, created_at asc);

alter table public.comments enable row level security;

create policy "Comments are publicly readable"
  on public.comments for select
  using (true);

create policy "Authenticated users can create comments as themselves"
  on public.comments for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own comments"
  on public.comments for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own comments"
  on public.comments for delete
  to authenticated
  using (auth.uid() = user_id);

-- 7. FOLLOWS -----------------------------------------------------------------
create table if not exists public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create index if not exists follows_following_id_idx on public.follows (following_id);

alter table public.follows enable row level security;

create policy "Follow relationships are publicly readable"
  on public.follows for select
  using (true);

create policy "Authenticated users can follow others"
  on public.follows for insert
  to authenticated
  with check (auth.uid() = follower_id and follower_id <> following_id);

create policy "Users can unfollow others"
  on public.follows for delete
  to authenticated
  using (auth.uid() = follower_id);

-- 8. BOOKMARKS (Private Saved Posts) -----------------------------------------
create table if not exists public.bookmarks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

alter table public.bookmarks enable row level security;

create policy "Users can read only their own bookmarks"
  on public.bookmarks for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can save bookmarks for themselves"
  on public.bookmarks for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete their own bookmarks"
  on public.bookmarks for delete
  to authenticated
  using (auth.uid() = user_id);

-- 9. SUPABASE STORAGE BUCKETS & POLICIES -------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'ringram-images',
    'ringram-images',
    true,
    10485760, -- 10 MB
    array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  ),
  (
    'ringram-videos',
    'ringram-videos',
    true,
    52428800, -- 50 MB
    array['video/mp4', 'video/webm', 'video/quicktime']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read access for published Ringram media
create policy "Public read access for Ringram media"
  on storage.objects for select
  using (bucket_id in ('ringram-images', 'ringram-videos'));

-- Users may only upload files into their own UID folder: <auth.uid()>/<filename>
create policy "Authenticated users upload media to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('ringram-images', 'ringram-videos')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update their own uploaded media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('ringram-images', 'ringram-videos')
    and owner = auth.uid()
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own uploaded media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('ringram-images', 'ringram-videos')
    and owner = auth.uid()
    and (storage.foldername(name))[1] = auth.uid()::text
  );
