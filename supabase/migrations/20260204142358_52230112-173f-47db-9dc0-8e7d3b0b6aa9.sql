-- Drop existing policies that need updating
DROP POLICY IF EXISTS "Members can view messages in their circles" ON circle_messages;
DROP POLICY IF EXISTS "Members can insert messages in their circles" ON circle_messages;

-- Create updated SELECT policy that includes guides
CREATE POLICY "Members and guides can view messages in their circles"
ON circle_messages
FOR SELECT
USING (
  -- Circle guide can always view
  EXISTS (
    SELECT 1 FROM circles 
    WHERE circles.id = circle_messages.circle_id 
    AND circles.guide_id = auth.uid()
  )
  OR
  -- Active members can view
  EXISTS (
    SELECT 1 FROM circle_members
    WHERE circle_members.circle_id = circle_messages.circle_id
    AND circle_members.user_id = auth.uid()
    AND circle_members.payment_status = 'active'
  )
  OR
  -- Special case for Founding Members Circle (public viewing)
  EXISTS (
    SELECT 1 FROM circles
    WHERE circles.id = circle_messages.circle_id
    AND circles.name = 'Founding Members Circle'
  )
);

-- Create updated INSERT policy that includes guides
CREATE POLICY "Members and guides can insert messages in their circles"
ON circle_messages
FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND (
    -- Circle guide can always insert
    EXISTS (
      SELECT 1 FROM circles 
      WHERE circles.id = circle_messages.circle_id 
      AND circles.guide_id = auth.uid()
    )
    OR
    -- Active members can insert
    EXISTS (
      SELECT 1 FROM circle_members
      WHERE circle_members.circle_id = circle_messages.circle_id
      AND circle_members.user_id = auth.uid()
      AND circle_members.payment_status = 'active'
    )
  )
);