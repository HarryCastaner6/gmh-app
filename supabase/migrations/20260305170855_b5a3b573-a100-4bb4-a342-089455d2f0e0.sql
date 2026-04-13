-- This is a data update, not a schema change, but we need it to fix access
-- Update Sophia Erik's mentor verification status to approved
UPDATE profiles SET mentor_verification_status = 'approved' WHERE id = '6ba0aa1a-a4ec-4e80-85f3-26a8b3a20100';