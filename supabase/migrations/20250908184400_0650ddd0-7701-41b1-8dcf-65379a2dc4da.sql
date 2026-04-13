-- Backup affiliate tracking tables and policies

-- 1) Clicks backup table
CREATE TABLE IF NOT EXISTS public.affiliate_clicks_backup (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  referral_code TEXT,
  referrer_email TEXT,
  session_id TEXT,
  ip_address TEXT,
  user_agent TEXT,
  page_url TEXT,
  user_id UUID,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'tracked'
);

ALTER TABLE public.affiliate_clicks_backup ENABLE ROW LEVEL SECURITY;

-- Policies: system insert/update; admins select
CREATE POLICY IF NOT EXISTS "System can insert affiliate clicks backup"
ON public.affiliate_clicks_backup
FOR INSERT
WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "System can update affiliate clicks backup"
ON public.affiliate_clicks_backup
FOR UPDATE
USING (true);

CREATE POLICY IF NOT EXISTS "Admins can view affiliate clicks backup"
ON public.affiliate_clicks_backup
FOR SELECT
USING (is_admin());

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_aff_clicks_created_at ON public.affiliate_clicks_backup(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_aff_clicks_referral_code ON public.affiliate_clicks_backup(referral_code);
CREATE INDEX IF NOT EXISTS idx_aff_clicks_session_id ON public.affiliate_clicks_backup(session_id);


-- 2) Conversions backup table
CREATE TABLE IF NOT EXISTS public.affiliate_conversions_backup (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  order_id TEXT NOT NULL,
  total_cost_cents INTEGER NOT NULL,
  product_id TEXT DEFAULT 'membership',
  user_email TEXT,
  user_id UUID,
  affiliate_id TEXT,
  referral_code TEXT,
  referrer_email TEXT,
  pap_status TEXT DEFAULT 'pending',
  pap_response TEXT,
  error TEXT,
  metadata JSONB DEFAULT '{}'::jsonb
);

ALTER TABLE public.affiliate_conversions_backup ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS "System can insert affiliate conversions backup"
ON public.affiliate_conversions_backup
FOR INSERT
WITH CHECK (true);

CREATE POLICY IF NOT EXISTS "System can update affiliate conversions backup"
ON public.affiliate_conversions_backup
FOR UPDATE
USING (true);

CREATE POLICY IF NOT EXISTS "Admins can view affiliate conversions backup"
ON public.affiliate_conversions_backup
FOR SELECT
USING (is_admin());

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_aff_conversions_created_at ON public.affiliate_conversions_backup(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_aff_conversions_order_id ON public.affiliate_conversions_backup(order_id);
CREATE INDEX IF NOT EXISTS idx_aff_conversions_referral_code ON public.affiliate_conversions_backup(referral_code);