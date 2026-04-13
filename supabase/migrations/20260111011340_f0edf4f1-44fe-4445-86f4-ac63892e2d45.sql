-- Update the new mentor profiles to be founding members with proper names
UPDATE public.profiles 
SET 
  is_founding_member = true,
  full_name = 'J. John Combs'
WHERE id = '7ffb22fa-a68b-455f-bf21-fd974f656999';

UPDATE public.profiles 
SET 
  is_founding_member = true,
  full_name = 'Dean Grey'
WHERE id = 'cc279ec1-cfcd-423e-94ce-fd622ed3446f';

-- Also update their verification requests with the correct names
UPDATE public.mentor_verification_requests 
SET full_name = 'J. John Combs'
WHERE user_id = '7ffb22fa-a68b-455f-bf21-fd974f656999';

UPDATE public.mentor_verification_requests 
SET full_name = 'Dean Grey'
WHERE user_id = 'cc279ec1-cfcd-423e-94ce-fd622ed3446f';