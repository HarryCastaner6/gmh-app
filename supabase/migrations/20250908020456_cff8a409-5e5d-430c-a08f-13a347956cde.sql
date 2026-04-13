-- Add referral tracking functionality
CREATE TABLE IF NOT EXISTS public.affiliate_referrals (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  referrer_email text NOT NULL,
  referred_user_id uuid REFERENCES public.profiles(id),
  referral_code text,
  ip_address text,
  user_agent text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  converted_at timestamp with time zone,
  conversion_value_cents integer DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'converted', 'cancelled'))
);

-- Enable RLS
ALTER TABLE public.affiliate_referrals ENABLE ROW LEVEL SECURITY;

-- Create policies for affiliate referrals
CREATE POLICY "Users can view referrals they made" 
ON public.affiliate_referrals 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE email = affiliate_referrals.referrer_email 
    AND id = auth.uid()
  )
);

CREATE POLICY "Users can view referrals where they were referred" 
ON public.affiliate_referrals 
FOR SELECT 
USING (auth.uid() = referred_user_id);

CREATE POLICY "System can insert affiliate referrals" 
ON public.affiliate_referrals 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "System can update affiliate referrals" 
ON public.affiliate_referrals 
FOR UPDATE 
USING (true);

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_referrer_email 
ON public.affiliate_referrals(referrer_email);

CREATE INDEX IF NOT EXISTS idx_affiliate_referrals_referred_user 
ON public.affiliate_referrals(referred_user_id);

-- Update the membership commission calculation to also track referrals
CREATE OR REPLACE FUNCTION public.calculate_membership_commission(membership_id_param uuid, referrer_id_param uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  membership_rec RECORD;
  referrer_membership_type TEXT;
  referrer_email TEXT;
  commission_rate DECIMAL(5,4);
  commission_amount INTEGER;
BEGIN
  -- Get membership details
  SELECT * INTO membership_rec FROM public.memberships WHERE id = membership_id_param;
  
  -- Skip if no commission eligible or no referrer
  IF NOT membership_rec.commission_eligible OR referrer_id_param IS NULL THEN
    RETURN;
  END IF;
  
  -- Get referrer's details
  SELECT m.membership_type, p.email INTO referrer_membership_type, referrer_email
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
  
  -- Update affiliate referral record if exists
  UPDATE public.affiliate_referrals 
  SET 
    converted_at = now(),
    conversion_value_cents = membership_rec.purchase_price_cents,
    status = 'converted'
  WHERE referred_user_id = membership_rec.user_id
    AND referrer_email = (SELECT email FROM public.profiles WHERE id = referrer_id_param)
    AND status = 'pending';
  
END;
$$;