-- Drop the conflicting trigger that overwrites tier with invalid values
DROP TRIGGER IF EXISTS set_circle_tier_from_price_trigger ON public.circles;

-- Update the function to use the correct tier values that match the constraint
CREATE OR REPLACE FUNCTION public.set_circle_tier_from_price()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Only set tier if it's null (don't override explicitly set tier)
  IF NEW.tier IS NULL THEN
    -- Set tier based on price_cents using valid constraint values
    IF NEW.price_cents = 0 THEN
      NEW.tier := 'community';
    ELSIF NEW.price_cents <= 4900 THEN
      NEW.tier := 'community';
    ELSIF NEW.price_cents <= 9900 THEN
      NEW.tier := 'pro';
    ELSE
      NEW.tier := 'scale';
    END IF;
  END IF;
  
  -- Set upload settings based on tier
  IF NEW.tier = 'community' THEN
    NEW.upload_settings := COALESCE(NEW.upload_settings, '{"maxImageSizeMB": 5, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb);
  ELSIF NEW.tier = 'pro' THEN
    NEW.upload_settings := COALESCE(NEW.upload_settings, '{"maxImageSizeMB": 10, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb);
  ELSE
    NEW.upload_settings := COALESCE(NEW.upload_settings, '{"maxImageSizeMB": 20, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb);
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Recreate the trigger (only on INSERT, not UPDATE, to allow explicit tier changes)
CREATE TRIGGER set_circle_tier_from_price_trigger
  BEFORE INSERT ON public.circles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_circle_tier_from_price();