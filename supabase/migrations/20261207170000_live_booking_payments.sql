-- LIVE booking payments (deposit + balance). Additive, new tables only. RLS on, no policies (server only).
-- Nothing here is used until BOOKING_CHECKOUT_LIVE_ENABLED=true and a live key is set.
create table if not exists public.retreat_payout_accounts (
  retreat_id uuid primary key references public.retreats(id) on delete cascade,
  connected_account text not null check (connected_account ~ '^acct_[A-Za-z0-9]+$'),
  policy_version text not null,
  policy_text text not null,              -- the cancellation policy the guest accepts; copied from the leader's approved terms
  enabled boolean not null default false, -- switched on per retreat by an admin after onboarding is finished
  created_at timestamptz not null default now()
);
alter table public.retreat_payout_accounts enable row level security;

create table if not exists public.live_bookings (
  id uuid primary key default gen_random_uuid(),
  retreat_id uuid not null references public.retreats(id),
  departure_id uuid,
  guest_email text not null,
  connected_account text not null,
  currency text not null,
  total_cents integer not null,
  deposit_cents integer not null,
  fee_cents integer not null,
  balance_cents integer not null,
  due_at timestamptz not null,
  deposit_session_id text not null unique,
  deposit_status text not null default 'pending',  -- pending | paid
  balance_session_id text,
  balance_url text,
  balance_status text not null default 'open',     -- open | paid
  reminder_status text,                            -- dry_run | sent | failed
  reminder_at timestamptz,
  policy_version text not null,
  policy_accepted_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table public.live_bookings enable row level security;
create index if not exists live_bookings_due_idx on public.live_bookings (deposit_status, balance_status, due_at);
