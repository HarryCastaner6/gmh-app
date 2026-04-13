-- Create table to track mentor capacity billing
CREATE TABLE public.mentor_capacity_billing (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  billing_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
  billing_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
  total_members_across_circles INTEGER NOT NULL DEFAULT 0,
  capacity_units INTEGER NOT NULL DEFAULT 0, -- Each unit = 10,000 members
  amount_cents INTEGER NOT NULL DEFAULT 0, -- $100 per unit = 10000 cents
  stripe_invoice_id TEXT,
  stripe_payment_intent_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, invoiced, paid, failed
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.mentor_capacity_billing ENABLE ROW LEVEL SECURITY;

-- Mentors can view their own billing records
CREATE POLICY "Mentors can view own capacity billing"
ON public.mentor_capacity_billing
FOR SELECT
USING (auth.uid() = mentor_id);

-- Admins can view all billing records
CREATE POLICY "Admins can view all capacity billing"
ON public.mentor_capacity_billing
FOR SELECT
USING (public.is_admin());

-- Only system (service role) can insert/update
CREATE POLICY "Service role can manage capacity billing"
ON public.mentor_capacity_billing
FOR ALL
USING (auth.jwt() ->> 'role' = 'service_role');

-- Create function to calculate mentor's total members across all circles
CREATE OR REPLACE FUNCTION public.calculate_mentor_capacity(p_mentor_id UUID)
RETURNS TABLE(
  total_members INTEGER,
  capacity_units INTEGER,
  amount_cents INTEGER
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_total_members INTEGER;
  v_capacity_units INTEGER;
  v_amount_cents INTEGER;
BEGIN
  -- Sum current_members across all circles owned by this mentor
  SELECT COALESCE(SUM(current_members), 0)
  INTO v_total_members
  FROM public.circles
  WHERE guide_id = p_mentor_id AND is_active = true;
  
  -- Calculate capacity units (1 unit per 10,000 members, rounded up)
  -- Free tier: first 10,000 members are free
  IF v_total_members <= 10000 THEN
    v_capacity_units := 0;
  ELSE
    v_capacity_units := CEIL((v_total_members - 10000)::NUMERIC / 10000);
  END IF;
  
  -- $100 per unit = 10000 cents
  v_amount_cents := v_capacity_units * 10000;
  
  RETURN QUERY SELECT v_total_members, v_capacity_units::INTEGER, v_amount_cents;
END;
$$;

-- Create index for efficient queries
CREATE INDEX idx_mentor_capacity_billing_mentor_id ON public.mentor_capacity_billing(mentor_id);
CREATE INDEX idx_mentor_capacity_billing_status ON public.mentor_capacity_billing(status);
CREATE INDEX idx_mentor_capacity_billing_period ON public.mentor_capacity_billing(billing_period_start, billing_period_end);

-- Add trigger for updated_at
CREATE TRIGGER update_mentor_capacity_billing_updated_at
BEFORE UPDATE ON public.mentor_capacity_billing
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();