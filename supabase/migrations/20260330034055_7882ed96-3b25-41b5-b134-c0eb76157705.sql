-- Fix create_founding_members_circle to set guide_id to avoid null user_id in trigger
CREATE OR REPLACE FUNCTION public.create_founding_members_circle()
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  circle_id UUID;
  v_admin_id UUID;
BEGIN
  SELECT id INTO circle_id
  FROM circles
  WHERE name = 'Founding Members Circle'
  LIMIT 1;

  IF circle_id IS NULL THEN
    -- Get an admin to be the guide
    SELECT p.id INTO v_admin_id
    FROM profiles p
    JOIN user_roles ur ON ur.user_id = p.id
    WHERE ur.role = 'admin'
    LIMIT 1;

    INSERT INTO circles (
      name,
      description,
      topic,
      price_cents,
      max_members,
      visibility,
      status,
      requires_approval,
      is_active,
      tier,
      guide_id
    ) VALUES (
      'Founding Members Circle',
      'Exclusive circle for founding members of Find Your Mentor.',
      'Community & Platform Development',
      0,
      1000,
      'public',
      'active',
      false,
      true,
      'community',
      v_admin_id
    )
    RETURNING id INTO circle_id;
  END IF;

  RETURN circle_id;
END;
$function$;

-- Now update Sophia's profile
UPDATE profiles
SET account_type = 'mentor',
    is_founding_member = true,
    has_custom_handle_access = true,
    availability_status = 'available',
    updated_at = now()
WHERE id = '6ba0aa1a-a4ec-4e80-85f3-26a8b3a20100';

-- Add mentor role
INSERT INTO user_roles (user_id, role)
VALUES ('6ba0aa1a-a4ec-4e80-85f3-26a8b3a20100', 'mentor')
ON CONFLICT (user_id, role) DO NOTHING;