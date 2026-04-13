-- Fix security warnings by setting search_path for functions
CREATE OR REPLACE FUNCTION get_current_membership_pricing()
RETURNS TABLE (
  tier_name TEXT,
  price_cents INTEGER,
  memberships_remaining INTEGER,
  is_golden_circle BOOLEAN
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  current_sold INTEGER;
  golden_circle_sold INTEGER;
BEGIN
  -- Get current stats
  SELECT total_memberships_sold, public.membership_stats.golden_circle_sold 
  INTO current_sold, golden_circle_sold
  FROM public.membership_stats 
  LIMIT 1;
  
  -- If no stats record exists, create one
  IF current_sold IS NULL THEN
    INSERT INTO public.membership_stats (total_memberships_sold, golden_circle_sold, current_tier)
    VALUES (0, 0, 0);
    current_sold := 0;
    golden_circle_sold := 0;
  END IF;
  
  -- Check if still selling Golden Circle memberships
  IF golden_circle_sold < 33 THEN
    RETURN QUERY SELECT 
      'Golden Circle Founding Member'::TEXT,
      59700::INTEGER,
      (33 - golden_circle_sold)::INTEGER,
      true::BOOLEAN;
  ELSE
    -- Find current tier based on total sold (excluding golden circle)
    RETURN QUERY SELECT 
      mt.tier_name,
      mt.price_cents,
      (mt.memberships_end - current_sold)::INTEGER,
      false::BOOLEAN
    FROM public.membership_tiers mt
    WHERE mt.tier_number > 0 
      AND current_sold >= mt.memberships_start - 33  -- Adjust for golden circle offset
      AND current_sold < mt.memberships_end - 33
    LIMIT 1;
  END IF;
END;
$$;

-- Fix security warnings by setting search_path for functions
CREATE OR REPLACE FUNCTION calculate_membership_commission(
  membership_id_param UUID,
  referrer_id_param UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  membership_rec RECORD;
  referrer_membership_type TEXT;
  commission_rate DECIMAL(5,4);
  commission_amount INTEGER;
BEGIN
  -- Get membership details
  SELECT * INTO membership_rec FROM public.memberships WHERE id = membership_id_param;
  
  -- Skip if no commission eligible or no referrer
  IF NOT membership_rec.commission_eligible OR referrer_id_param IS NULL THEN
    RETURN;
  END IF;
  
  -- Get referrer's membership type
  SELECT membership_type INTO referrer_membership_type
  FROM public.memberships m
  JOIN public.profiles p ON m.user_id = p.id
  WHERE m.user_id = referrer_id_param
  ORDER BY m.purchased_at DESC
  LIMIT 1;
  
  -- Calculate commission based on referrer type
  IF referrer_membership_type = 'golden_circle' THEN
    -- Golden Circle members get no commission (non-commissioned)
    RETURN;
  ELSIF referrer_membership_type = 'founding' THEN
    -- Founding members get 20% on direct referrals
    commission_rate := 0.20;
  ELSE
    -- Regular members get 10% on direct referrals
    commission_rate := 0.10;
  END IF;
  
  commission_amount := (membership_rec.purchase_price_cents * commission_rate)::INTEGER;
  
  -- Insert commission record
  INSERT INTO public.affiliate_commissions (
    affiliate_user_id,
    membership_id,
    commission_type,
    commission_rate,
    commission_amount_cents
  ) VALUES (
    referrer_id_param,
    membership_id_param,
    'direct',
    commission_rate,
    commission_amount
  );
  
END;
$$;

-- Fix security warnings by setting search_path for functions
CREATE OR REPLACE FUNCTION update_membership_stats()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Update stats when a new membership is purchased
  IF TG_OP = 'INSERT' AND NEW.status = 'active' THEN
    UPDATE public.membership_stats SET
      total_memberships_sold = total_memberships_sold + 1,
      golden_circle_sold = CASE 
        WHEN NEW.membership_type = 'golden_circle' THEN golden_circle_sold + 1
        ELSE golden_circle_sold
      END,
      total_revenue_cents = total_revenue_cents + NEW.purchase_price_cents,
      updated_at = now();
      
    -- Calculate and create commission if applicable
    PERFORM calculate_membership_commission(NEW.id, NEW.referrer_id);
  END IF;
  
  RETURN NEW;
END;
$$;