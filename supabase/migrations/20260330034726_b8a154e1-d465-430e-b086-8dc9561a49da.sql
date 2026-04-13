-- Fix RLS policy for circle_learning_materials to allow guides to INSERT
-- The existing policy has no WITH CHECK clause, which blocks inserts

DROP POLICY IF EXISTS "Guides and council can manage materials" ON circle_learning_materials;

CREATE POLICY "Guides and council can manage materials"
ON circle_learning_materials
FOR ALL
USING (
  (EXISTS (
    SELECT 1 FROM circles
    WHERE circles.id = circle_learning_materials.circle_id
      AND circles.guide_id = auth.uid()
  ))
  OR
  (EXISTS (
    SELECT 1 FROM circle_members
    WHERE circle_members.circle_id = circle_learning_materials.circle_id
      AND circle_members.user_id = auth.uid()
      AND circle_members.role = 'council'
  ))
)
WITH CHECK (
  (EXISTS (
    SELECT 1 FROM circles
    WHERE circles.id = circle_learning_materials.circle_id
      AND circles.guide_id = auth.uid()
  ))
  OR
  (EXISTS (
    SELECT 1 FROM circle_members
    WHERE circle_members.circle_id = circle_learning_materials.circle_id
      AND circle_members.user_id = auth.uid()
      AND circle_members.role = 'council'
  ))
);