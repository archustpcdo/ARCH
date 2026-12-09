-- ARCH: PROFILES + REGISTRATION COMPLETION
-- Run this ONCE in Supabase > SQL Editor. It is safe to re-run.
-- It does not change or delete your existing tables, users, or research records.
--
-- Passwords are never stored here. Supabase Auth keeps them (hashed) in auth.users.

-- 1. Profiles table ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  registration_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Each signed-in user can read, create, and edit ONLY their own profile row.
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
on public.profiles for select to authenticated
using (id = auth.uid());

drop policy if exists "Users can create own profile" on public.profiles;
create policy "Users can create own profile"
on public.profiles for insert to authenticated
with check (id = auth.uid());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
on public.profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- 2. Backfill: accounts that already registered with email + password ---------
-- These people already chose a password, so they should not be asked to
-- "complete registration" again. Google-only accounts are NOT backfilled:
-- they will be asked to finish registration the next time they sign in.
insert into public.profiles (id, email, full_name, registration_completed)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name'),
  true
from auth.users u
where exists (
  select 1 from auth.identities i
  where i.user_id = u.id and i.provider = 'email'
)
on conflict (id) do nothing;

-- 3. Make the database enforce it, not just the interface ---------------------
-- Hiding the homepage in JavaScript is not a security control. These policies make
-- sure an account that has not completed registration cannot read research
-- records or open research documents, even by calling Supabase directly.
create or replace function public.has_completed_registration()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and registration_completed
  );
$$;

revoke all on function public.has_completed_registration() from public, anon;
grant execute on function public.has_completed_registration() to authenticated;

drop policy if exists "Signed-in users can view approved research" on public.research;
create policy "Signed-in users can view approved research"
on public.research for select to authenticated
using (status = 'approved' and public.has_completed_registration());

drop policy if exists "Signed-in users can read approved research files" on storage.objects;
create policy "Signed-in users can read approved research files"
on storage.objects for select to authenticated
using (
  bucket_id = 'research-documents'
  and (storage.foldername(name))[1] = 'approved'
  and public.has_completed_registration()
);
