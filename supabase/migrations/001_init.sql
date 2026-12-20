-- Joy's Guitar Lessons — membership system schema
-- Run this whole file in Supabase Dashboard > SQL Editor > New query > Run.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id int primary key,
  slug text unique not null,
  title text not null,
  level text not null check (level in ('Beginner','Intermediate')),
  topic text,
  description text,
  video_path text not null,
  sort_order int not null,
  is_published boolean not null default true
);

create table if not exists public.memberships (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','active','revoked','expired')),
  starts_at timestamptz,
  expires_at timestamptz,
  approved_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

-- 5-minute QR payment window sessions
create table if not exists public.payment_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  status text not null default 'active' check (status in ('active','submitted','expired')),
  created_at timestamptz not null default now()
);

create table if not exists public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  session_id uuid references public.payment_sessions(id),
  amount_paise int not null default 20000 check (amount_paise = 20000),
  utr text,
  proof_path text,
  note text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  submitted_at timestamptz not null default now(),
  submitted_within_window boolean,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  target_user_id uuid references public.profiles(id),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Admin check used by RLS (security definer avoids recursive policy checks)
create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Create a profile automatically when a student signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.lessons enable row level security;
alter table public.memberships enable row level security;
alter table public.payment_sessions enable row level security;
alter table public.payment_requests enable row level security;
alter table public.audit_log enable row level security;

drop policy if exists "profiles: own or admin read" on public.profiles;
create policy "profiles: own or admin read" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles: own update (not role)" on public.profiles;
create policy "profiles: own update (not role)" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

drop policy if exists "lessons: published read" on public.lessons;
create policy "lessons: published read" on public.lessons
  for select using (is_published = true or public.is_admin());

drop policy if exists "memberships: own or admin read" on public.memberships;
create policy "memberships: own or admin read" on public.memberships
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "payment_sessions: own or admin read" on public.payment_sessions;
create policy "payment_sessions: own or admin read" on public.payment_sessions
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "payment_requests: own or admin read" on public.payment_requests;
create policy "payment_requests: own or admin read" on public.payment_requests
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "audit_log: admin read" on public.audit_log;
create policy "audit_log: admin read" on public.audit_log
  for select using (public.is_admin());

-- NOTE: writes to memberships/payment_requests/audit_log happen only through
-- server actions using the service-role key AFTER server-side auth checks,
-- so no insert/update policies are granted to students. That is intentional:
-- a student cannot approve themselves or extend their own membership.

-- Private storage buckets (videos + payment screenshots are never public)
insert into storage.buckets (id, name, public)
values ('lesson-videos', 'lesson-videos', false),
       ('payment-proofs', 'payment-proofs', false)
on conflict (id) do update set public = false;

-- Storage policies: admins may read proofs; nobody gets public video access.
-- Signed URLs are issued server-side with the service role after the
-- membership + expiry check.
drop policy if exists "payment-proofs: admin read" on storage.objects;
create policy "payment-proofs: admin read" on storage.objects
  for select using (bucket_id = 'payment-proofs' and public.is_admin());

drop policy if exists "lesson-videos: admin manage" on storage.objects;
create policy "lesson-videos: admin manage" on storage.objects
  for all using (bucket_id = 'lesson-videos' and public.is_admin())
  with check (bucket_id = 'lesson-videos' and public.is_admin());
