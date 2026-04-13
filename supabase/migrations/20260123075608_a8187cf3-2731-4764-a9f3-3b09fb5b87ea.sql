-- Fix: Allow users with pending/approved mentor applications to create circles
-- This enables the circle creation flow as part of mentor onboarding

-- First, create a security definer function to check mentor application status
CREATE OR REPLACE FUNCTION public.has_mentor_application(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.mentor_verification_requests
    WHERE user_id = _user_id
      AND status IN ('pending', 'approved')
  )
$$;

-- Drop the existing policy
DROP POLICY IF EXISTS "Mentors and guides can create circles" ON public.circles;

-- Create updated policy that includes users with mentor applications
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
    -- Check if user is marked as mentor in profiles
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND (is_mentor = true OR account_type = 'mentor')
    )
    OR
    -- Check if user has a pending or approved mentor application
    has_mentor_application(auth.uid())
  )
);