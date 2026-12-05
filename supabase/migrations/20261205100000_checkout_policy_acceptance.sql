-- Proof that a guest accepted a retreat's cancellation policy before paying. Additive. NOT yet applied.
create table if not exists public.checkout_policy_acceptance (
  id uuid primary key default gen_random_uuid(),
  checkout_session_id text not null,
  retreat text not null,
  policy_version text not null,
  policy_sha256 text not null,
  accepted_at timestamptz not null,
  email_hash text not null,
  ip_hash text not null,
  livemode boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.checkout_policy_acceptance enable row level security;
create index if not exists checkout_policy_acceptance_session_idx on public.checkout_policy_acceptance (checkout_session_id);
