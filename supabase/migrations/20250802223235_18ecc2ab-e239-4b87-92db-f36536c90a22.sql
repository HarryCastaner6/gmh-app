-- Fix the security definer view by dropping and recreating without SECURITY DEFINER
DROP VIEW IF EXISTS public.mentor_matches;

-- Recreate the view as a regular view (not security definer)
CREATE VIEW public.mentor_matches AS
SELECT DISTINCT
  s1.user_id AS finder_id,
  s1.mentor_id,
  LEAST(s1.created_at, s2.created_at) AS match_date
FROM public.mentor_swipes s1
JOIN public.mentor_swipes s2 ON s1.mentor_id = s2.user_id AND s1.user_id = s2.mentor_id
WHERE s1.swipe_direction = 'right' AND s2.swipe_direction = 'right';

-- Fix the update function to have proper search path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public', 'pg_temp'
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;