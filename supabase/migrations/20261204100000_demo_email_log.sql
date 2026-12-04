-- Rate-limit log for the public booking demo test email. Stores only hashes, never the address or IP.
CREATE TABLE IF NOT EXISTS public.demo_email_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email_hash text NOT NULL,
  ip_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS demo_email_log_created_idx ON public.demo_email_log (created_at);
ALTER TABLE public.demo_email_log ENABLE ROW LEVEL SECURITY;
