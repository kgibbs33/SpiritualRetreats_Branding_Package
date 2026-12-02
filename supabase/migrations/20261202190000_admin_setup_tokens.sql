-- One-time set-password links for admin accounts. Only the SHA-256 of the token is stored.
CREATE TABLE IF NOT EXISTS public.admin_setup_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid NOT NULL REFERENCES public.admin_users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE CHECK (length(token_hash) = 64),
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_admin_setup_user ON public.admin_setup_tokens (admin_user_id);
ALTER TABLE public.admin_setup_tokens ENABLE ROW LEVEL SECURITY;
