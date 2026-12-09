-- Identity and business verification (checklist 8 Dec, section 11) and notice log (section 8). ADDITIVE ONLY.
create table if not exists public.professional_verifications (
  id uuid primary key default gen_random_uuid(),
  subject_type text not null check (subject_type in ('retreat_leader','venue','facilitator')),
  subject_id uuid not null,
  contact_email text,
  status text not null default 'requested' check (status in ('requested','submitted','more_info','verified','rejected')),
  token_hash text unique check (token_hash is null or length(token_hash) = 64),
  token_expires_at timestamptz,
  admin_notes text,
  verified_by_name text,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_prof_verif_subject on public.professional_verifications (subject_type, subject_id);
alter table public.professional_verifications enable row level security;

create table if not exists public.verification_documents (
  id uuid primary key default gen_random_uuid(),
  verification_id uuid not null references public.professional_verifications(id) on delete cascade,
  doc_type text not null check (doc_type in ('identity_document','proof_of_address','business_registration','authority_to_represent','qualification','permit_licence','insurance','other')),
  storage_path text not null,
  filename text not null,
  mime_type text,
  byte_size integer,
  created_at timestamptz not null default now()
);
alter table public.verification_documents enable row level security;

create table if not exists public.legal_notices (
  id uuid primary key default gen_random_uuid(),
  subject_type text not null check (subject_type in ('retreat_leader','venue','facilitator')),
  subject_id uuid,
  contact_email text,
  kind text not null check (kind in ('cancel_membership','downgrade','do_not_renew','close_account','other')),
  channel text not null check (channel in ('account','email')),
  received_at timestamptz not null default now(),
  effective_date date,
  confirmation_sent_at timestamptz,
  details text,
  recorded_by_name text,
  created_at timestamptz not null default now()
);
alter table public.legal_notices enable row level security;

insert into storage.buckets (id, name, public) values ('verification-docs','verification-docs', false) on conflict (id) do nothing;
