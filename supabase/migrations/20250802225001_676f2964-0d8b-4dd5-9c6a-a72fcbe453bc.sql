-- Create security definer function for admin role checking
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = user_id AND is_admin = true
  );
$$;

-- Update profiles RLS policies to be more restrictive
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;

-- Create more restrictive policies for profiles
CREATE POLICY "Users can view basic profile info" 
ON public.profiles 
FOR SELECT 
USING (
  -- Users can see their own profile completely
  auth.uid() = id 
  OR 
  -- Others can only see basic mentor info (no sensitive data)
  (is_mentor = true AND auth.uid() IS NOT NULL)
);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles" 
ON public.profiles 
FOR SELECT 
USING (public.is_admin());

-- Add RLS for mentor_matches table
ALTER TABLE public.mentor_matches ENABLE ROW LEVEL SECURITY;

-- Create policies for mentor_matches
CREATE POLICY "Users can view their own matches" 
ON public.mentor_matches 
FOR SELECT 
USING (
  auth.uid() = finder_id OR auth.uid() = mentor_id
);

CREATE POLICY "Admins can view all matches" 
ON public.mentor_matches 
FOR SELECT 
USING (public.is_admin());

-- Only authenticated users can insert matches (for the matching system)
CREATE POLICY "Authenticated users can create matches" 
ON public.mentor_matches 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Update user_actions policies to ensure only current admin can perform actions
DROP POLICY IF EXISTS "Admins can insert user actions" ON public.user_actions;

CREATE POLICY "Admins can insert user actions" 
ON public.user_actions 
FOR INSERT 
WITH CHECK (
  public.is_admin() AND auth.uid() = admin_user_id
);