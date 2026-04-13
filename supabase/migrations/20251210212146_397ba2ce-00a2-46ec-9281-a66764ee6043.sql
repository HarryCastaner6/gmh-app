-- Add monetization and Stripe Connect fields to circles table
ALTER TABLE public.circles 
ADD COLUMN IF NOT EXISTS pricing_model TEXT DEFAULT 'free' CHECK (pricing_model IN ('free', 'one_time', 'subscription')),
ADD COLUMN IF NOT EXISTS billing_period TEXT DEFAULT 'monthly' CHECK (billing_period IN ('monthly', 'yearly', 'weekly')),
ADD COLUMN IF NOT EXISTS stripe_price_id TEXT,
ADD COLUMN IF NOT EXISTS stripe_product_id TEXT,
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'usd',
ADD COLUMN IF NOT EXISTS welcome_message TEXT,
ADD COLUMN IF NOT EXISTS target_audience TEXT,
ADD COLUMN IF NOT EXISTS cover_image_url TEXT,
ADD COLUMN IF NOT EXISTS short_description TEXT,
ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS features_enabled JSONB DEFAULT '{"home": true, "conversation": true, "forum": true, "ask": true, "learn": true, "meet": true, "members": true, "mentor": true, "lumina": true}'::jsonb;

-- Add Stripe Connect fields to profiles for mentors
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS stripe_connect_account_id TEXT,
ADD COLUMN IF NOT EXISTS stripe_connect_onboarding_complete BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS stripe_connect_charges_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS stripe_connect_payouts_enabled BOOLEAN DEFAULT false;

-- Create a table to track circle subscriptions
CREATE TABLE IF NOT EXISTS public.circle_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID NOT NULL REFERENCES public.circles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT,
  stripe_customer_id TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'trialing', 'incomplete')),
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(circle_id, user_id)
);

-- Enable RLS on circle_subscriptions
ALTER TABLE public.circle_subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can view their own subscriptions
CREATE POLICY "Users can view own subscriptions" ON public.circle_subscriptions
FOR SELECT USING (auth.uid() = user_id);

-- Circle guides can view subscriptions for their circles
CREATE POLICY "Guides can view circle subscriptions" ON public.circle_subscriptions
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.circles 
    WHERE circles.id = circle_subscriptions.circle_id 
    AND circles.guide_id = auth.uid()
  )
);

-- System can insert/update subscriptions (via edge functions)
CREATE POLICY "Service role can manage subscriptions" ON public.circle_subscriptions
FOR ALL USING (auth.role() = 'service_role');

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_circle_subscriptions_user ON public.circle_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_circle_subscriptions_circle ON public.circle_subscriptions(circle_id);
CREATE INDEX IF NOT EXISTS idx_circles_invite_code ON public.circles(invite_code);
CREATE INDEX IF NOT EXISTS idx_profiles_stripe_connect ON public.profiles(stripe_connect_account_id);

-- Function to generate unique invite codes
CREATE OR REPLACE FUNCTION public.generate_circle_invite_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.invite_code IS NULL THEN
    NEW.invite_code := LOWER(SUBSTRING(MD5(RANDOM()::TEXT || CLOCK_TIMESTAMP()::TEXT) FOR 8));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to auto-generate invite codes
DROP TRIGGER IF EXISTS trigger_generate_invite_code ON public.circles;
CREATE TRIGGER trigger_generate_invite_code
BEFORE INSERT ON public.circles
FOR EACH ROW
EXECUTE FUNCTION public.generate_circle_invite_code();

-- Add comment for documentation
COMMENT ON COLUMN public.circles.pricing_model IS 'Monetization model: free, one_time payment, or subscription';
COMMENT ON COLUMN public.circles.features_enabled IS 'JSON object controlling which tabs/features are enabled for this circle';