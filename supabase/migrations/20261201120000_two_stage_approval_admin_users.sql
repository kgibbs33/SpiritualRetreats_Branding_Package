-- Two-stage approval, individual admin logins and audit trail.
-- ADDITIVE ONLY: no table, column or function that the live site uses is
-- removed or changed. The old publish_retreat_submission() function is left
-- in place (the new code simply never calls it).

-- 1) Submission statuses: widen the CHECK so registration approval is its own
--    state and no longer implies publication.
DO $$
DECLARE c text;
BEGIN
  FOR c IN
    SELECT conname FROM pg_constraint
    WHERE conrelid = 'public.retreat_submissions'::regclass AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%status%'
  LOOP
    EXECUTE format('ALTER TABLE public.retreat_submissions DROP CONSTRAINT %I', c);
  END LOOP;
END $$;

ALTER TABLE public.retreat_submissions
  ADD CONSTRAINT retreat_submissions_status_check
  CHECK (status IN ('pending','registration_approved','awaiting_info','listing_submitted','listing_approved','membership_active','live','rejected','approved'));
-- 'approved' is kept only for rows approved under the old one-click flow.

ALTER TABLE public.retreat_submissions
  ADD COLUMN IF NOT EXISTS review_clock_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS reviewed_by_name text,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;

-- Memberships: one per listing. Founding = free Bronze for 2027 (Leader Terms 5.8).
CREATE TABLE IF NOT EXISTS public.listing_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL UNIQUE REFERENCES public.retreat_submissions(id),
  plan text NOT NULL DEFAULT 'bronze' CHECK (plan IN ('bronze','silver','gold')),
  kind text NOT NULL CHECK (kind IN ('founding_free','monthly','annual')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','ended')),
  activated_at timestamptz NOT NULL DEFAULT now(),
  activated_by_name text,
  ends_at timestamptz
);
ALTER TABLE public.listing_memberships ENABLE ROW LEVEL SECURITY;

-- Secure links for leaders (professional account + membership step). Only the SHA-256 of the token is stored.
CREATE TABLE IF NOT EXISTS public.leader_access_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES public.retreat_submissions(id),
  purpose text NOT NULL CHECK (purpose IN ('account','membership')),
  token_hash text NOT NULL UNIQUE CHECK (length(token_hash) = 64),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_leader_tokens_submission ON public.leader_access_tokens (submission_id, purpose);
ALTER TABLE public.leader_access_tokens ENABLE ROW LEVEL SECURITY;

-- The detailed listing a leader prepares after registration approval.
CREATE TABLE IF NOT EXISTS public.listing_drafts (
  submission_id uuid PRIMARY KEY REFERENCES public.retreat_submissions(id),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz,
  membership_terms_accepted_at timestamptz,
  membership_terms_version text
);
ALTER TABLE public.listing_drafts ENABLE ROW LEVEL SECURITY;

-- 2) Individual admin accounts
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  display_name text NOT NULL,
  role text NOT NULL DEFAULT 'reviewer' CHECK (role IN ('owner','reviewer')),
  password_hash text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  must_change_password boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);

-- 3) Who did what, when (append-only by convention; the app only inserts)
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid REFERENCES public.admin_users(id),
  admin_name text NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  from_status text,
  to_status text,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_entity ON public.admin_audit_log (entity_type, entity_id, created_at DESC);

-- 4) Configurable settings (review target length, etc.)
CREATE TABLE IF NOT EXISTS public.app_settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.app_settings (key, value) VALUES ('review_target_working_days', '5')
ON CONFLICT (key) DO NOTHING;

-- Server-only tables: RLS on, no policies = only the service-role key can read/write.
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
