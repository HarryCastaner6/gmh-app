-- Create membership tiers table
CREATE TABLE public.membership_tiers (
  id SERIAL PRIMARY KEY,
  tier_number INTEGER NOT NULL UNIQUE,
  tier_name TEXT NOT NULL,
  memberships_start INTEGER NOT NULL,
  memberships_end INTEGER NOT NULL,
  price_cents INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create memberships table
CREATE TABLE public.memberships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  membership_type TEXT NOT NULL CHECK (membership_type IN ('golden_circle', 'founding', 'regular')),
  tier_id INTEGER REFERENCES membership_tiers(id),
  purchase_price_cents INTEGER NOT NULL,
  stripe_payment_intent_id TEXT,
  commission_eligible BOOLEAN NOT NULL DEFAULT true,
  referrer_id UUID REFERENCES auth.users(id),
  membership_number INTEGER NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'cancelled')),
  purchased_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create affiliate commissions table
CREATE TABLE public.affiliate_commissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  affiliate_user_id UUID NOT NULL REFERENCES auth.users(id),
  membership_id UUID NOT NULL REFERENCES memberships(id),
  commission_type TEXT NOT NULL CHECK (commission_type IN ('direct', 'second_tier')),
  commission_rate DECIMAL(5,4) NOT NULL,
  commission_amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  paid_at TIMESTAMP WITH TIME ZONE NULL
);

-- Create membership statistics table for tracking
CREATE TABLE public.membership_stats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  total_memberships_sold INTEGER NOT NULL DEFAULT 0,
  golden_circle_sold INTEGER NOT NULL DEFAULT 0,
  current_tier INTEGER NOT NULL DEFAULT 1,
  total_revenue_cents BIGINT NOT NULL DEFAULT 0,
  total_commissions_paid_cents BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insert initial membership tiers
INSERT INTO membership_tiers (tier_number, tier_name, memberships_start, memberships_end, price_cents) VALUES
(0, 'Golden Circle', 1, 33, 59700),
(1, 'Tier 1', 34, 83, 99700),
(2, 'Tier 2', 84, 133, 149700),
(3, 'Tier 3', 134, 233, 199700),
(4, 'Tier 4', 234, 333, 249700),
(5, 'Tier 5', 334, 433, 299700),
(6, 'Tier 6', 434, 533, 349700),
(7, 'Tier 7', 534, 633, 399700),
(8, 'Tier 8', 634, 733, 449700),
(9, 'Tier 9', 734, 833, 499700),
(10, 'Tier 10', 834, 933, 549700),
(11, 'Tier 11', 934, 1033, 599700),
(12, 'Tier 12', 1034, 1133, 649700),
(13, 'Tier 13', 1134, 1233, 699700),
(14, 'Tier 14', 1234, 1333, 749700),
(15, 'Tier 15', 1334, 1433, 799700),
(16, 'Tier 16', 1434, 1533, 849700),
(17, 'Tier 17', 1534, 1633, 899700),
(18, 'Tier 18', 1634, 1733, 949700),
(19, 'Tier 19', 1734, 1833, 999700),
(20, 'Tier 20+', 1834, 5033, 1000000);

-- Insert initial stats record
INSERT INTO membership_stats (total_memberships_sold, golden_circle_sold, current_tier, total_revenue_cents, total_commissions_paid_cents) 
VALUES (0, 0, 0, 0, 0);

-- Enable RLS on all tables
ALTER TABLE public.membership_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_stats ENABLE ROW LEVEL SECURITY;

-- RLS policies for membership_tiers (publicly viewable)
CREATE POLICY "Anyone can view membership tiers" ON public.membership_tiers
FOR SELECT USING (true);

-- RLS policies for memberships
CREATE POLICY "Users can view their own memberships" ON public.memberships
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own memberships" ON public.memberships
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all memberships" ON public.memberships
FOR SELECT USING (is_admin());

CREATE POLICY "Admins can update memberships" ON public.memberships
FOR UPDATE USING (is_admin());

-- RLS policies for affiliate_commissions
CREATE POLICY "Users can view their own commissions" ON public.affiliate_commissions
FOR SELECT USING (auth.uid() = affiliate_user_id);

CREATE POLICY "System can insert commissions" ON public.affiliate_commissions
FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all commissions" ON public.affiliate_commissions
FOR SELECT USING (is_admin());

CREATE POLICY "Admins can update commissions" ON public.affiliate_commissions
FOR UPDATE USING (is_admin());

-- RLS policies for membership_stats (publicly viewable for transparency)
CREATE POLICY "Anyone can view membership stats" ON public.membership_stats
FOR SELECT USING (true);

CREATE POLICY "System can update stats" ON public.membership_stats
FOR UPDATE USING (true);

-- Function to get current membership pricing
CREATE OR REPLACE FUNCTION get_current_membership_pricing()
RETURNS TABLE (
  tier_name TEXT,
  price_cents INTEGER,
  memberships_remaining INTEGER,
  is_golden_circle BOOLEAN
) 
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Function to calculate commission for a membership
CREATE OR REPLACE FUNCTION calculate_membership_commission(
  membership_id_param UUID,
  referrer_id_param UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Function to update membership stats after purchase
CREATE OR REPLACE FUNCTION update_membership_stats()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Create trigger for automatic stats updating
CREATE TRIGGER membership_stats_trigger
  AFTER INSERT OR UPDATE ON public.memberships
  FOR EACH ROW
  EXECUTE FUNCTION update_membership_stats();

-- Add membership fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS membership_id UUID REFERENCES memberships(id),
ADD COLUMN IF NOT EXISTS membership_type TEXT,
ADD COLUMN IF NOT EXISTS is_founding_member BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS referral_earnings_cents INTEGER DEFAULT 0;