-- Function to get pending payouts for processing
CREATE OR REPLACE FUNCTION public.get_pending_payouts(batch_size integer DEFAULT 50)
RETURNS TABLE (
  payout_id uuid,
  affiliate_user_id uuid,
  affiliate_email text,
  amount_cents integer,
  payout_method text,
  payout_details jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    apr.id AS payout_id,
    apr.affiliate_user_id,
    COALESCE(p.email, '') AS affiliate_email,
    apr.amount_cents,
    apr.payout_method,
    apr.payout_details
  FROM public.affiliate_payout_requests apr
  JOIN public.profiles p ON p.id = apr.affiliate_user_id
  WHERE apr.status = 'pending'
  ORDER BY apr.created_at ASC
  LIMIT batch_size;
END;
$$;

-- Function to mark a payout as processing
CREATE OR REPLACE FUNCTION public.mark_payout_processing(payout_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.affiliate_payout_requests
  SET status = 'processing', updated_at = now()
  WHERE id = payout_id;
END;
$$;

-- Function to complete a payout
CREATE OR REPLACE FUNCTION public.complete_payout(
  payout_id uuid,
  transaction_id text,
  processed_by_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.affiliate_payout_requests
  SET 
    status = 'completed',
    processed_at = now(),
    processed_by = processed_by_id,
    admin_notes = COALESCE(admin_notes, '') || ' Stripe Transfer: ' || transaction_id,
    updated_at = now()
  WHERE id = payout_id;
END;
$$;

-- Function to fail a payout
CREATE OR REPLACE FUNCTION public.fail_payout(
  payout_id uuid,
  failure_reason text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.affiliate_payout_requests
  SET 
    status = 'failed',
    admin_notes = COALESCE(admin_notes, '') || ' Failure: ' || failure_reason,
    updated_at = now()
  WHERE id = payout_id;
END;
$$;