-- Add tier column to circles table for clearer tier tracking
ALTER TABLE public.circles 
ADD COLUMN IF NOT EXISTS tier TEXT DEFAULT 'growth' CHECK (tier IN ('broadcast', 'growth', 'leadership', 'mastermind'));

-- Add upload_settings column to store tier-specific upload rules
ALTER TABLE public.circles 
ADD COLUMN IF NOT EXISTS upload_settings JSONB DEFAULT '{"maxImageSizeMB": 5, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb;

-- Create function to auto-set tier based on price
CREATE OR REPLACE FUNCTION public.set_circle_tier_from_price()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Set tier based on price_cents
  IF NEW.price_cents <= 1700 THEN
    NEW.tier := 'broadcast';
    NEW.upload_settings := '{"maxImageSizeMB": 5, "allowMemberPosts": false, "allowMemberImages": false}'::jsonb;
  ELSIF NEW.price_cents <= 4700 THEN
    NEW.tier := 'growth';
    NEW.upload_settings := '{"maxImageSizeMB": 5, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb;
  ELSIF NEW.price_cents <= 9700 THEN
    NEW.tier := 'leadership';
    NEW.upload_settings := '{"maxImageSizeMB": 5, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb;
  ELSE
    NEW.tier := 'mastermind';
    NEW.upload_settings := '{"maxImageSizeMB": 5, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to auto-set tier on insert/update
DROP TRIGGER IF EXISTS set_circle_tier_trigger ON public.circles;
CREATE TRIGGER set_circle_tier_trigger
  BEFORE INSERT OR UPDATE OF price_cents ON public.circles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_circle_tier_from_price();

-- Update existing circles to have correct tier based on price
UPDATE public.circles
SET tier = CASE
  WHEN price_cents <= 1700 THEN 'broadcast'
  WHEN price_cents <= 4700 THEN 'growth'
  WHEN price_cents <= 9700 THEN 'leadership'
  ELSE 'mastermind'
END,
upload_settings = CASE
  WHEN price_cents <= 1700 THEN '{"maxImageSizeMB": 5, "allowMemberPosts": false, "allowMemberImages": false}'::jsonb
  ELSE '{"maxImageSizeMB": 5, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb
END
WHERE tier IS NULL OR upload_settings IS NULL;

-- Add RLS policy for circle_messages to enforce posting permissions based on tier
-- First, create a helper function to check if user can post
CREATE OR REPLACE FUNCTION public.can_post_in_circle(p_circle_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_circle RECORD;
  v_is_guide BOOLEAN;
BEGIN
  -- Get circle details
  SELECT tier, upload_settings, guide_id INTO v_circle
  FROM public.circles
  WHERE id = p_circle_id;
  
  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;
  
  -- Check if user is the guide (always can post)
  v_is_guide := (v_circle.guide_id = p_user_id);
  IF v_is_guide THEN
    RETURN TRUE;
  END IF;
  
  -- Check tier-based permissions
  IF v_circle.tier = 'broadcast' THEN
    -- Broadcast tier: only guide can post
    RETURN FALSE;
  END IF;
  
  -- Check if user is a member of the circle
  RETURN EXISTS (
    SELECT 1 FROM public.circle_members
    WHERE circle_id = p_circle_id
    AND user_id = p_user_id
    AND payment_status = 'active'
  );
END;
$$;

-- Create function to check if user can upload images
CREATE OR REPLACE FUNCTION public.can_upload_images_in_circle(p_circle_id UUID, p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_circle RECORD;
BEGIN
  -- Get circle details
  SELECT tier, upload_settings, guide_id INTO v_circle
  FROM public.circles
  WHERE id = p_circle_id;
  
  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;
  
  -- Guide can always upload
  IF v_circle.guide_id = p_user_id THEN
    RETURN TRUE;
  END IF;
  
  -- Check tier-based permissions
  IF v_circle.tier = 'broadcast' THEN
    RETURN FALSE;
  END IF;
  
  -- Check member status and upload_settings
  IF v_circle.upload_settings->>'allowMemberImages' = 'true' THEN
    RETURN EXISTS (
      SELECT 1 FROM public.circle_members
      WHERE circle_id = p_circle_id
      AND user_id = p_user_id
      AND payment_status = 'active'
    );
  END IF;
  
  RETURN FALSE;
END;
$$;