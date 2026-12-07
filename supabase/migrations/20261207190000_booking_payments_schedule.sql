-- Instalment schedule (40/40/20). Additive. RLS on, no policies (server only). Unused until the flags are on.
alter table public.live_bookings add column if not exists schedule_kind text;          -- three | two | full
alter table public.live_bookings add column if not exists starts_at timestamptz;
alter table public.live_bookings add column if not exists livemode boolean not null default true;
alter table public.retreat_payout_accounts add column if not exists livemode boolean not null default true;

create table if not exists public.booking_payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.live_bookings(id) on delete cascade,
  seq integer not null check (seq between 1 and 3),
  amount_cents integer not null,
  due_at timestamptz not null,
  status text not null default 'pending',       -- pending | paid
  session_id text,                              -- latest Stripe Checkout session for this instalment
  reminders_sent integer not null default 0,    -- 0..3 (7 days, 3 days, due day)
  reminder_status text,                         -- dry_run | sent | failed (latest)
  reminder_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique (booking_id, seq)
);
alter table public.booking_payments enable row level security;
create index if not exists booking_payments_due_idx on public.booking_payments (status, due_at);
