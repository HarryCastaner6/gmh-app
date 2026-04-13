
-- Fix RLS policy for circles table to allow mentors to create circles
-- The current policy requires is_guide() which checks user_roles table,
-- but mentors don't get roles assigned there automatically

-- Drop the existing restrictive INSERT policy
DROP POLICY IF EXISTS "Guides can create circles" ON public.circles;

-- Create a new INSERT policy that checks both user_roles AND profiles.is_mentor
CREATE POLICY "Mentors and guides can create circles" 
ON public.circles 
FOR INSERT 
TO authenticated
WITH CHECK (
  auth.uid() = guide_id 
  AND (
    -- Check if user has guide/mentor/admin role in user_roles
    is_guide(auth.uid())
    OR 
    -- OR check if user is marked as mentor in profiles
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND (is_mentor = true OR account_type = 'mentor')
    )
  )
);

-- Also create a function to auto-assign 'guide' role when a mentor creates their first circle
-- This ensures future operations work smoothly
CREATE OR REPLACE FUNCTION public.assign_guide_role_on_circle_creation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert guide role if not exists
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.guide_id, 'guide')
  ON CONFLICT (user_id, role) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Create trigger to auto-assign guide role
DROP TRIGGER IF EXISTS assign_guide_role_trigger ON public.circles;
CREATE TRIGGER assign_guide_role_trigger
  AFTER INSERT ON public.circles
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_guide_role_on_circle_creation();

-- Also fix: Auto-assign mentor role when user signs up as mentor
CREATE OR REPLACE FUNCTION public.assign_mentor_role_on_profile_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If user becomes a mentor, assign the mentor role
  IF (NEW.is_mentor = true OR NEW.account_type = 'mentor') 
     AND (OLD.is_mentor IS DISTINCT FROM NEW.is_mentor OR OLD.account_type IS DISTINCT FROM NEW.account_type) THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'mentor')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for profile updates
DROP TRIGGER IF EXISTS assign_mentor_role_on_profile_trigger ON public.profiles;
CREATE TRIGGER assign_mentor_role_on_profile_trigger
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_mentor_role_on_profile_update();

-- Backfill: Assign mentor role to existing mentors who don't have it
INSERT INTO public.user_roles (user_id, role)
SELECT p.id, 'mentor'
FROM public.profiles p
WHERE (p.is_mentor = true OR p.account_type = 'mentor')
  AND NOT EXISTS (
    SELECT 1 FROM public.user_roles ur 
    WHERE ur.user_id = p.id AND ur.role IN ('mentor', 'guide', 'admin')
  )
ON CONFLICT (user_id, role) DO NOTHING;
