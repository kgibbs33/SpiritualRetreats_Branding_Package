-- Admin settings per retreat (Gordana's checklist): full payment only, and a custom schedule agreed in writing with the leader.
alter table public.retreat_payout_accounts add column if not exists full_payment_only boolean not null default false;
-- custom_schedule example: [{"pct":40,"when":"booking"},{"pct":60,"when":"before_start_months","months":1}]
alter table public.retreat_payout_accounts add column if not exists custom_schedule jsonb;
