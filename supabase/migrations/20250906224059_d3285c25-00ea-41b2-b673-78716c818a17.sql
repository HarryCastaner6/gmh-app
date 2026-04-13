-- Create function to set admin with acting user context for audit triggers
CREATE OR REPLACE FUNCTION public.make_user_admin_with_actor(
  target_user_id uuid,
  acting_admin_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Ensure acting_admin_id is provided
  IF acting_admin_id IS NULL THEN
    RAISE EXCEPTION 'acting_admin_id cannot be null';
  END IF;

  -- Set the request JWT subject so auth.uid() inside triggers resolves to the acting admin
  PERFORM set_config('request.jwt.claim.sub', acting_admin_id::text, true);

  -- Update the profile admin flag (triggers will log the change using auth.uid())
  UPDATE public.profiles
  SET is_admin = true,
      updated_at = now()
  WHERE id = target_user_id;
END;
$$;

-- Allow authenticated and service roles to execute (SECURITY DEFINER handles actual perms)
GRANT EXECUTE ON FUNCTION public.make_user_admin_with_actor(uuid, uuid) TO anon, authenticated, service_role;