-- Fix: Guides (via circles.guide_id) need access to manage/view materials and meetings
-- Currently only circle_members with role='guide' is checked, but guides aren't always in circle_members

-- 1. Drop and recreate circle_learning_materials policies
DROP POLICY IF EXISTS "Guides and council can manage materials" ON circle_learning_materials;
DROP POLICY IF EXISTS "Members can view published materials in their circles" ON circle_learning_materials;

CREATE POLICY "Guides and council can manage materials"
ON circle_learning_materials FOR ALL USING (
  EXISTS (
    SELECT 1 FROM circles WHERE circles.id = circle_learning_materials.circle_id AND circles.guide_id = auth.uid()
  )
  OR
  EXISTS (
    SELECT 1 FROM circle_members
    WHERE circle_members.circle_id = circle_learning_materials.circle_id
    AND circle_members.user_id = auth.uid()
    AND circle_members.role = 'council'
  )
);

CREATE POLICY "Members can view published materials in their circles"
ON circle_learning_materials FOR SELECT USING (
  is_published = true AND (
    EXISTS (
      SELECT 1 FROM circle_members
      WHERE circle_members.circle_id = circle_learning_materials.circle_id
      AND circle_members.user_id = auth.uid()
      AND circle_members.payment_status = 'active'
    )
    OR EXISTS (
      SELECT 1 FROM circles WHERE circles.id = circle_learning_materials.circle_id AND circles.guide_id = auth.uid()
    )
  )
);

-- 2. Drop and recreate circle_meetings policies
DROP POLICY IF EXISTS "Guides and council can manage meetings" ON circle_meetings;
DROP POLICY IF EXISTS "Members can view meetings for their circles" ON circle_meetings;

CREATE POLICY "Guides and council can manage meetings"
ON circle_meetings FOR ALL USING (
  EXISTS (
    SELECT 1 FROM circles WHERE circles.id = circle_meetings.circle_id AND circles.guide_id = auth.uid()
  )
  OR
  EXISTS (
    SELECT 1 FROM circle_members
    WHERE circle_members.circle_id = circle_meetings.circle_id
    AND circle_members.user_id = auth.uid()
    AND circle_members.role = 'council'
  )
);

CREATE POLICY "Members can view meetings for their circles"
ON circle_meetings FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM circle_members
    WHERE circle_members.circle_id = circle_meetings.circle_id
    AND circle_members.user_id = auth.uid()
    AND circle_members.payment_status = 'active'
  )
  OR EXISTS (
    SELECT 1 FROM circles WHERE circles.id = circle_meetings.circle_id AND circles.guide_id = auth.uid()
  )
);

-- 3. Fix circle_meeting_attendees - guides need to see attendees too
DROP POLICY IF EXISTS "Guides can manage all attendees" ON circle_meeting_attendees;
DROP POLICY IF EXISTS "Members can view attendees for their circle meetings" ON circle_meeting_attendees;

CREATE POLICY "Guides can manage all attendees"
ON circle_meeting_attendees FOR ALL USING (
  EXISTS (
    SELECT 1 FROM circle_meetings cm
    JOIN circles c ON cm.circle_id = c.id
    WHERE cm.id = circle_meeting_attendees.meeting_id AND c.guide_id = auth.uid()
  )
);

CREATE POLICY "Members can view attendees for their circle meetings"
ON circle_meeting_attendees FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM circle_meetings cm
    JOIN circle_members cmem ON cm.circle_id = cmem.circle_id
    WHERE cm.id = circle_meeting_attendees.meeting_id
    AND cmem.user_id = auth.uid()
    AND cmem.payment_status = 'active'
  )
);