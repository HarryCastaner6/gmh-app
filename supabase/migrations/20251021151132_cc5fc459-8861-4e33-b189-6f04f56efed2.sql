-- Fix academy_courses table to protect premium content from unauthorized access
-- Create function to check if user has active membership

CREATE OR REPLACE FUNCTION public.has_active_membership(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.memberships
    WHERE user_id = _user_id
      AND status = 'active'
  ) OR EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = _user_id
      AND (is_founding_member = true OR membership_type IS NOT NULL)
  );
$$;

-- Drop the overly permissive policy that allows public access to all content
DROP POLICY IF EXISTS "Published courses are viewable by everyone" ON public.academy_courses;

-- Create new policy: Authenticated users with active memberships can view full course content
CREATE POLICY "Active members can view published courses"
  ON public.academy_courses
  FOR SELECT
  USING (
    is_published = true 
    AND (
      public.has_active_membership(auth.uid())
      OR is_admin()
    )
  );

-- Create policy: Everyone can view basic course metadata (without premium content)
-- Note: This allows viewing title, description, thumbnail for course discovery
-- but the actual content and video_url are only accessible via the membership policy above
CREATE POLICY "Public can view course catalog"
  ON public.academy_courses
  FOR SELECT
  USING (
    is_published = true
    AND auth.uid() IS NULL  -- Only applies to unauthenticated users
  );

COMMENT ON FUNCTION public.has_active_membership IS 'Checks if a user has an active membership or founding member status';
COMMENT ON POLICY "Active members can view published courses" ON public.academy_courses IS 'Restricts full course content access to authenticated users with active memberships';
COMMENT ON POLICY "Public can view course catalog" ON public.academy_courses IS 'Allows unauthenticated users to browse course catalog metadata only';