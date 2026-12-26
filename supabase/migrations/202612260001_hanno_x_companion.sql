-- Hanno X Companion Schema Migration
-- Adds profile metadata, custom compounds (with 3D structure JSON),
-- molecule bookmarks, personal study notes, and an auto-profile trigger.
-- Safe to run on top of 202612220001_initial.sql (idempotent).

-- 1. Extend public.profiles with Hanno X companion fields
alter table public.profiles
  add column if not exists role text not null default 'student'
    check (role in ('student', 'researcher', 'educator', 'enthusiast')),
  add column if not exists institution text,
  add column if not exists bio text,
  add column if not exists favorite_element text default 'C',
  add column if not exists updated_at timestamptz not null default now();

-- 2. Auto-create a profile row when a new user signs up with Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  insert into public.profiles (id, display_name, role, institution, preferred_language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    coalesce(
      case
        when (new.raw_user_meta_data ->> 'role') in ('student', 'researcher', 'educator', 'enthusiast')
          then (new.raw_user_meta_data ->> 'role')
        else 'student'
      end,
      'student'
    ),
    new.raw_user_meta_data ->> 'institution',
    coalesce(
      case
        when (new.raw_user_meta_data ->> 'preferred_language') in ('en', 'ar', 'ja')
          then (new.raw_user_meta_data ->> 'preferred_language')
        else 'en'
      end,
      'en'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. Custom compounds created by users (supports auto & custom 3D atom/bond editor)
create table if not exists public.custom_molecules (
  id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  formula text not null,
  category text not null check (category in ('simple', 'organic', 'inorganic')),
  elements text[] not null default '{}',
  atoms_count integer not null check (atoms_count > 0),
  bonds_summary text,
  geometry text,
  description text,
  color text,
  molar_mass text,
  hybridization text,
  bond_angle text,
  polarity text,
  boiling_point text,
  state_at_stp text,
  structure jsonb not null default '{"atoms":[],"bonds":[],"anchor":0}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- 4. Bookmarked molecules (built-in or custom)
create table if not exists public.molecule_bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  molecule_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, molecule_id)
);

-- 5. Personal study notes per molecule
create table if not exists public.molecule_notes (
  user_id uuid not null references auth.users(id) on delete cascade,
  molecule_id text not null,
  note text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, molecule_id)
);

-- 6. Enable Row Level Security (RLS) so each user only accesses their own data
alter table public.custom_molecules enable row level security;
alter table public.molecule_bookmarks enable row level security;
alter table public.molecule_notes enable row level security;

drop policy if exists "Users manage own custom molecules" on public.custom_molecules;
create policy "Users manage own custom molecules" on public.custom_molecules
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own bookmarks" on public.molecule_bookmarks;
create policy "Users manage own bookmarks" on public.molecule_bookmarks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users manage own molecule notes" on public.molecule_notes;
create policy "Users manage own molecule notes" on public.molecule_notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 7. Indexes for faster per-user lookups
create index if not exists custom_molecules_user_id_idx on public.custom_molecules(user_id);
create index if not exists molecule_bookmarks_user_id_idx on public.molecule_bookmarks(user_id);
create index if not exists molecule_notes_user_id_idx on public.molecule_notes(user_id);

-- 8. Keep updated_at current on edits
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists set_custom_molecules_updated_at on public.custom_molecules;
create trigger set_custom_molecules_updated_at
  before update on public.custom_molecules
  for each row execute function public.set_updated_at();

drop trigger if exists set_molecule_notes_updated_at on public.molecule_notes;
create trigger set_molecule_notes_updated_at
  before update on public.molecule_notes
  for each row execute function public.set_updated_at();
