-- TEST-MODE bookings for the deposit + balance demo. Additive, new table only. RLS on, no policies (server only).
create table if not exists public.test_balance_bookings (
  id uuid primary key default gen_random_uuid(),
  retreat text not null,
  guest_email text not null,
  connected_account text not null,
  total_cents integer not null,
  deposit_cents integer not null,
  fee_cents integer not null,
  balance_cents integer not null,
  currency text not null default 'eur',
  due_at timestamptz not null,
  deposit_session_id text not null,
  balance_session_id text,
  balance_url text,
  balance_status text not null default 'open',   -- open | paid
  reminder_status text,                          -- dry_run | sent | failed
  reminder_at timestamptz,
  livemode boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.test_balance_bookings enable row level security;
create index if not exists test_balance_bookings_due_idx on public.test_balance_bookings (balance_status, due_at);
