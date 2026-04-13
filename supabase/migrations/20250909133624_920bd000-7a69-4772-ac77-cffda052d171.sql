-- Create a stored procedure for creating payout requests to avoid type issues
CREATE OR REPLACE FUNCTION public.create_payout_request(
  p_affiliate_user_id UUID,
  p_amount_cents INTEGER,
  p_payout_method TEXT,
  p_payout_details JSONB
) RETURNS UUID AS $$
DECLARE
  payout_id UUID;
BEGIN
  INSERT INTO public.affiliate_payout_requests (
    affiliate_user_id,
    amount_cents,
    payout_method,
    payout_details,
    status
  ) VALUES (
    p_affiliate_user_id,
    p_amount_cents,
    p_payout_method,
    p_payout_details,
    'pending'
  ) RETURNING id INTO payout_id;
  
  RETURN payout_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;