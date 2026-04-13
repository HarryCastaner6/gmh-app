CREATE OR REPLACE FUNCTION public.set_circle_tier_from_price()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.tier IS NULL THEN
    NEW.tier := 'community';
  END IF;
  
  IF NEW.tier = 'community' THEN
    NEW.upload_settings := COALESCE(NEW.upload_settings, '{"maxImageSizeMB": 5, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb);
  ELSIF NEW.tier = 'starter' THEN
    NEW.upload_settings := COALESCE(NEW.upload_settings, '{"maxImageSizeMB": 10, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb);
  ELSIF NEW.tier = 'pro' THEN
    NEW.upload_settings := COALESCE(NEW.upload_settings, '{"maxImageSizeMB": 25, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb);
  ELSE
    NEW.upload_settings := COALESCE(NEW.upload_settings, '{"maxImageSizeMB": 5, "allowMemberPosts": true, "allowMemberImages": true}'::jsonb);
  END IF;
  
  RETURN NEW;
END;
$function$;