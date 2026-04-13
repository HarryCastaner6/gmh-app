
-- Assign founding member numbers based on creation order
WITH numbered AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC) as rn
  FROM profiles
  WHERE is_founding_member = true
  AND founding_member_number IS NULL
)
UPDATE profiles p
SET founding_member_number = n.rn
FROM numbered n
WHERE p.id = n.id;

-- Auto-enroll all founding members into the Founding Members Circle if not already enrolled
INSERT INTO circle_members (circle_id, user_id, role, payment_status)
SELECT 
  'dda8d36f-ca54-4ddb-8e37-fda63c557a04',
  p.id,
  'member',
  'active'
FROM profiles p
WHERE p.is_founding_member = true
AND NOT EXISTS (
  SELECT 1 FROM circle_members cm
  WHERE cm.circle_id = 'dda8d36f-ca54-4ddb-8e37-fda63c557a04'
  AND cm.user_id = p.id
)
ON CONFLICT DO NOTHING;

-- Update current_members count on the Founding Members Circle
UPDATE circles
SET current_members = (
  SELECT COUNT(*) FROM circle_members
  WHERE circle_id = 'dda8d36f-ca54-4ddb-8e37-fda63c557a04'
  AND payment_status = 'active'
)
WHERE id = 'dda8d36f-ca54-4ddb-8e37-fda63c557a04';
