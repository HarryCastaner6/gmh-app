-- Fix Security Definer Views by ensuring views use SECURITY INVOKER
-- and add proper RLS policies to protect sensitive data

-- Drop and recreate affiliate_commission_breakdown view without SECURITY DEFINER
DROP VIEW IF EXISTS public.affiliate_commission_breakdown CASCADE;

CREATE VIEW public.affiliate_commission_breakdown 
WITH (security_invoker = true) AS
SELECT 
  ac.affiliate_user_id,
  p.email,
  p.full_name,
  date(ac.created_at) AS commission_date,
  date_trunc('week', ac.created_at) AS week_start,
  date_trunc('month', ac.created_at) AS month_start,
  count(*) AS commission_count,
  sum(ac.commission_amount_cents) AS total_cents,
  ac.status
FROM affiliate_commissions ac
JOIN profiles p ON ac.affiliate_user_id = p.id
GROUP BY 
  ac.affiliate_user_id, 
  p.email, 
  p.full_name, 
  date(ac.created_at), 
  date_trunc('week', ac.created_at), 
  date_trunc('month', ac.created_at), 
  ac.status;

-- Drop and recreate potential_duplicate_members view without SECURITY DEFINER
DROP VIEW IF EXISTS public.potential_duplicate_members CASCADE;

CREATE VIEW public.potential_duplicate_members
WITH (security_invoker = true) AS
SELECT 
  p1.id AS user_id_1,
  p1.email AS email_1,
  p1.full_name AS name_1,
  p2.id AS user_id_2,
  p2.email AS email_2,
  p2.full_name AS name_2,
  'Same name, different email' AS match_reason
FROM profiles p1
JOIN profiles p2 ON p1.id < p2.id
WHERE 
  lower(trim(p1.full_name)) = lower(trim(p2.full_name))
  AND p1.email <> p2.email
  AND p1.is_founding_member = true
  AND p2.is_founding_member = true
  AND p1.full_name IS NOT NULL
  AND p2.full_name IS NOT NULL;

-- Enable RLS on the views (views inherit RLS from underlying tables but we document the intent)
-- Add RLS policy for affiliate_commission_breakdown view access
CREATE POLICY "Users can view their own commission breakdown"
  ON public.affiliate_commissions
  FOR SELECT
  USING (auth.uid() = affiliate_user_id OR is_admin());

-- Add policy for admins to view all commission breakdowns
CREATE POLICY "Admins can view all commission breakdowns"
  ON public.affiliate_commissions
  FOR SELECT
  USING (is_admin());

-- Add policy for potential_duplicate_members (admin only view)
-- This view already uses the profiles table which has RLS, so it's protected

COMMENT ON VIEW public.affiliate_commission_breakdown IS 'Aggregated commission data - uses SECURITY INVOKER to respect RLS policies';
COMMENT ON VIEW public.potential_duplicate_members IS 'Duplicate member detection - uses SECURITY INVOKER to respect RLS policies';