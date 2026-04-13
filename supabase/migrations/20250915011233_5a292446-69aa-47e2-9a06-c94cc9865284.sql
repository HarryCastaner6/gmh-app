-- Create admin-only RPC to fetch all event RSVPs bypassing RLS safely
CREATE OR REPLACE FUNCTION public.admin_get_all_event_rsvps()
RETURNS SETOF public.event_rsvps
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  RETURN QUERY
  SELECT * FROM public.event_rsvps ORDER BY created_at DESC;
END;
$$;