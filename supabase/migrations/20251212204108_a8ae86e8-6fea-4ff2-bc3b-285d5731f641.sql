-- Fix function search path for generate_random_handle
CREATE OR REPLACE FUNCTION public.generate_random_handle()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN 'u_' || LOWER(SUBSTRING(MD5(RANDOM()::TEXT || CLOCK_TIMESTAMP()::TEXT) FOR 12));
END;
$$;