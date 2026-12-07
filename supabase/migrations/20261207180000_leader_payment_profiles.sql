-- Payment answers from the retreat intake form. Additive, new table only. RLS on, no policies (server only).
create table if not exists public.leader_payment_profiles (
  submission_id uuid primary key references public.retreat_submissions(id) on delete cascade,
  country text not null,                       -- ISO 3166-1 alpha-2
  stripe_coverage text not null,               -- covered | limited | not_covered (computed server side)
  stripe_status text not null,                 -- has_account | will_set_up | need_help | no_stripe
  cancellation_policy text,
  needs_attention boolean not null default false, -- true when Light Path must follow up
  attention_reason text,
  created_at timestamptz not null default now()
);
alter table public.leader_payment_profiles enable row level security;
create index if not exists leader_payment_profiles_attention_idx on public.leader_payment_profiles (needs_attention);
