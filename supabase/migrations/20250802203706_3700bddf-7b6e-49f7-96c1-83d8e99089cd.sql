-- Fix security issues by setting proper search_path for the function
CREATE OR REPLACE FUNCTION public.auto_approve_admin_content()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = 'public'
AS $$
BEGIN
  -- Check if the user is an admin
  IF EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = NEW.user_id AND is_admin = true
  ) THEN
    NEW.status = 'approved';
    NEW.reviewed_at = now();
    NEW.reviewed_by = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$;