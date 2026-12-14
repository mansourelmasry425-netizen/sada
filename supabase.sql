-- Sada database setup.
-- Paste ALL of this into Supabase → SQL Editor → New query → Run. Run it once.

-- 1) Profiles: one per account (username + display name)
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_.]{3,20}$'),
  display_name text not null default '' check (char_length(display_name) <= 40),
  created_at timestamptz not null default now()
);

-- 2) Friendships: a request from one user to another; status becomes 'accepted'
create table if not exists public.friendships (
  id bigint generated always as identity primary key,
  requester uuid not null references public.profiles(id) on delete cascade,
  addressee uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  unique (requester, addressee),
  check (requester <> addressee)
);

-- 3) Playlists (tracks are stored as a JSON list)
create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  tracks jsonb not null default '[]'::jsonb check (jsonb_typeof(tracks) = 'array' and jsonb_array_length(tracks) <= 1000),
  is_public boolean not null default true,      -- true = friends can see it
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4) Liked songs
create table if not exists public.likes (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  track_id text not null,
  track jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, track_id)
);

-- 5) What each person is listening to right now (only friends can see it)
create table if not exists public.listening (
  user_id uuid primary key default auth.uid() references public.profiles(id) on delete cascade,
  track jsonb,
  updated_at timestamptz not null default now()
);

-- Helper: are two users friends?
create or replace function public.are_friends(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from friendships
    where status = 'accepted'
      and ((requester = a and addressee = b) or (requester = b and addressee = a))
  );
$$;

-- Helper: is a username free? (works before signing up)
create or replace function public.username_available(u text)
returns boolean language sql stable security definer set search_path = public as $$
  select not exists (select 1 from profiles where username = lower(u));
$$;
grant execute on function public.username_available(text) to anon, authenticated;

-- Create the profile automatically when someone signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  uname text := lower(new.raw_user_meta_data->>'username');
begin
  if uname ~ '^[a-z0-9_.]{3,20}$' then
    insert into profiles (id, username, display_name)
    values (new.id, uname, left(coalesce(new.raw_user_meta_data->>'display_name', uname), 40))
    on conflict do nothing;
  end if;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Security rules (Row Level Security): who can read/write what
alter table public.profiles    enable row level security;
alter table public.friendships enable row level security;
alter table public.playlists   enable row level security;
alter table public.likes       enable row level security;
alter table public.listening   enable row level security;

-- profiles: logged-in users can look people up; you can only create/edit your own
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated using (true);
drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- friendships: you see your own; you can send requests; only the receiver can accept; either side can remove
drop policy if exists "friends read" on public.friendships;
create policy "friends read" on public.friendships for select to authenticated using (auth.uid() in (requester, addressee));
drop policy if exists "friends request" on public.friendships;
create policy "friends request" on public.friendships for insert to authenticated with check (requester = auth.uid() and status = 'pending');
drop policy if exists "friends accept" on public.friendships;
create policy "friends accept" on public.friendships for update to authenticated using (addressee = auth.uid()) with check (addressee = auth.uid() and status = 'accepted');
drop policy if exists "friends remove" on public.friendships;
create policy "friends remove" on public.friendships for delete to authenticated using (auth.uid() in (requester, addressee));

-- playlists: yours, plus your friends' playlists that are shared with friends
drop policy if exists "playlists read" on public.playlists;
create policy "playlists read" on public.playlists for select to authenticated
  using (owner = auth.uid() or (is_public and public.are_friends(owner, auth.uid())));
drop policy if exists "playlists write own" on public.playlists;
create policy "playlists write own" on public.playlists for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

-- likes: private
drop policy if exists "likes own" on public.likes;
create policy "likes own" on public.likes for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- listening: you and your friends
drop policy if exists "listening read" on public.listening;
create policy "listening read" on public.listening for select to authenticated
  using (user_id = auth.uid() or public.are_friends(user_id, auth.uid()));
drop policy if exists "listening write own" on public.listening;
create policy "listening write own" on public.listening for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
