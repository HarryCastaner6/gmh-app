-- Allow mentors to view finder interests when connected via mentor_matches
-- or when they're in the same circle (mentor is guide)

-- Drop existing restrictive policy
DROP POLICY IF EXISTS "Users can view their own interests" ON public.user_interests;

-- Create new policy that allows:
-- 1. Users to view their own interests
-- 2. Mentors to view interests of finders they're connected to
-- 3. Circle guides to view interests of circle members
CREATE POLICY "Users and connected mentors can view interests"
ON public.user_interests
FOR SELECT
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.mentor_matches mm
    WHERE mm.finder_id = user_interests.user_id
    AND mm.mentor_id = auth.uid()
    AND mm.status IN ('pending', 'active')
  )
  OR EXISTS (
    SELECT 1 FROM public.circle_members cm
    JOIN public.circles c ON c.id = cm.circle_id
    WHERE cm.user_id = user_interests.user_id
    AND c.guide_id = auth.uid()
    AND cm.payment_status = 'active'
  )
  OR public.is_admin()
);

-- Allow mentors to update connection status (approve/decline)
DROP POLICY IF EXISTS "Users can update their matches" ON public.mentor_matches;

CREATE POLICY "Users can update their own matches"
ON public.mentor_matches
FOR UPDATE
USING (
  auth.uid() = finder_id 
  OR auth.uid() = mentor_id
)
WITH CHECK (
  auth.uid() = finder_id 
  OR auth.uid() = mentor_id
);