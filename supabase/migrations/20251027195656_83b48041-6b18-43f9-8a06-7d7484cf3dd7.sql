-- Update sophia@findyourmentor.com to have both finder and mentor status
UPDATE public.profiles
SET 
  is_mentor = true,
  mentor_verification_status = 'approved',
  updated_at = now()
WHERE email = 'sophia@findyourmentor.com';