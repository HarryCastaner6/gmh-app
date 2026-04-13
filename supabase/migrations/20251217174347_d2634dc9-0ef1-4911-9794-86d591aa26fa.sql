-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Users can view their circle memberships" ON public.circle_members;

-- Create a new policy that allows members to view all members in their circles
CREATE POLICY "Members can view members in their circles"
ON public.circle_members FOR SELECT
TO authenticated
USING (
  -- Can see own memberships
  auth.uid() = user_id
  OR
  -- Can see all members in circles where user is a member
  EXISTS (
    SELECT 1 FROM public.circle_members cm
    WHERE cm.circle_id = circle_members.circle_id
    AND cm.user_id = auth.uid()
    AND cm.payment_status = 'active'
  )
  OR
  -- Admins can see all
  is_admin()
);