-- Fix search_path for functions (security linter warnings)
CREATE OR REPLACE FUNCTION public.update_alpha_feedback_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path = public;