-- DEMO ONLY: planner and venue accounts with admin-approved edits. Separate tables, never touches real retreats.
create table if not exists public.member_demo_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  kind text not null default 'planner' check (kind in ('planner','venue')),
  created_at timestamptz not null default now()
);
create table if not exists public.member_demo_login_tokens (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.member_demo_accounts(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.member_demo_listings (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.member_demo_accounts(id) on delete cascade,
  title text not null,
  summary text not null default '',
  dates_text text not null default '',
  price_text text not null default '',
  updated_at timestamptz not null default now()
);
create table if not exists public.member_demo_changes (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.member_demo_listings(id) on delete cascade,
  account_id uuid not null references public.member_demo_accounts(id) on delete cascade,
  changes jsonb not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note text,
  reviewed_by_name text,
  reviewed_at timestamptz,
  submitted_at timestamptz not null default now()
);
alter table public.member_demo_accounts enable row level security;
alter table public.member_demo_login_tokens enable row level security;
alter table public.member_demo_listings enable row level security;
alter table public.member_demo_changes enable row level security;
-- No policies on purpose: only the server (service role) can read or write these tables.
create index if not exists member_demo_changes_status_idx on public.member_demo_changes (status, submitted_at);
