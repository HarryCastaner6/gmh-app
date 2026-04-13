-- Add column to track if user has paid for custom handle
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS has_custom_handle_access BOOLEAN DEFAULT false;

-- Create function to generate random handle
CREATE OR REPLACE FUNCTION public.generate_random_handle()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN 'u_' || LOWER(SUBSTRING(MD5(RANDOM()::TEXT || CLOCK_TIMESTAMP()::TEXT) FOR 12));
END;
$$;

-- Update existing null handles with random strings
UPDATE public.profiles 
SET handle = generate_random_handle()
WHERE handle IS NULL;

-- Create trigger to auto-generate handle on new user creation
CREATE OR REPLACE FUNCTION public.set_default_handle()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.handle IS NULL THEN
    NEW.handle := generate_random_handle();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_profile_handle ON public.profiles;
CREATE TRIGGER set_profile_handle
  BEFORE INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_default_handle();

-- Create table for handle subscription purchases
CREATE TABLE IF NOT EXISTS public.handle_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT,
  status TEXT DEFAULT 'active',
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.handle_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own handle subscription"
  ON public.handle_subscriptions FOR SELECT
  USING (auth.uid() = user_id);

-- Storage tracking table for admin alerts
CREATE TABLE IF NOT EXISTS public.storage_usage (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE,
  total_bytes BIGINT DEFAULT 0,
  file_count INTEGER DEFAULT 0,
  last_calculated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.storage_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view storage usage"
  ON public.storage_usage FOR SELECT
  USING (public.is_admin());

CREATE POLICY "Circle guides can view their storage"
  ON public.storage_usage FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.circles 
    WHERE circles.id = storage_usage.circle_id 
    AND circles.guide_id = auth.uid()
  ));