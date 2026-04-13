-- Allow public read access to approved mentor profiles
CREATE POLICY "Public can view approved mentor profiles"
ON public.profiles
FOR SELECT
USING (
  is_mentor = true AND mentor_verification_status = 'approved'
);

-- Allow public read access to approved verification details
CREATE POLICY "Public can view approved mentor verification"
ON public.mentor_verification_requests
FOR SELECT
USING (
  status = 'approved'
);
