-- Run this once in Supabase SQL Editor
-- Project → SQL Editor → New Query → paste → Run

-- 1) Create the secrets table
create table if not exists public.secrets (
  id uuid not null default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  value text not null,
  created_at timestamptz not null default now()
);

-- 2) Index for fast per-user lookups
create index if not exists secrets_user_id_idx on public.secrets(user_id);

-- 3) Enable Row Level Security
alter table public.secrets enable row level security;

-- 4) Grants
grant select, insert, update, delete on public.secrets to authenticated;

-- 5) Policies: each user only sees/modifies their own rows
drop policy if exists "secrets_select_own" on public.secrets;
create policy "secrets_select_own"
  on public.secrets
  for select
  to authenticated
  using (auth.uid() is not null and auth.uid() = user_id);

drop policy if exists "secrets_insert_own" on public.secrets;
create policy "secrets_insert_own"
  on public.secrets
  for insert
  to authenticated
  with check (auth.uid() is not null and auth.uid() = user_id);

drop policy if exists "secrets_update_own" on public.secrets;
create policy "secrets_update_own"
  on public.secrets
  for update
  to authenticated
  using (auth.uid() is not null and auth.uid() = user_id)
  with check (auth.uid() is not null and auth.uid() = user_id);

drop policy if exists "secrets_delete_own" on public.secrets;
create policy "secrets_delete_own"
  on public.secrets
  for delete
  to authenticated
  using (auth.uid() is not null and auth.uid() = user_id);
