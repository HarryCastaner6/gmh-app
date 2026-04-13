-- Update RLS policy to also allow founding members to be publicly visible
DROP POLICY IF EXISTS "Public can view approved mentor profiles" ON profiles;
CREATE POLICY "Public can view approved mentor profiles" ON profiles
  FOR SELECT
  USING (
    (is_mentor = true AND mentor_verification_status = 'approved')
    OR is_founding_member = true
  );