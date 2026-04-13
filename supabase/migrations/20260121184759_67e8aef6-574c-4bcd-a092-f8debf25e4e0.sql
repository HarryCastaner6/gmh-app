-- Delete Dean Grey test account and all related data
-- First remove circle memberships
DELETE FROM circle_members WHERE user_id = 'cc279ec1-cfcd-423e-94ce-fd622ed3446f';

-- Then delete the profile
DELETE FROM profiles WHERE id = 'cc279ec1-cfcd-423e-94ce-fd622ed3446f';