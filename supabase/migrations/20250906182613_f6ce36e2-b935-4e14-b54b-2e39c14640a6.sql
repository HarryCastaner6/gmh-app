-- Clean up current test mentor data
DELETE FROM public.mentor_verification_requests 
WHERE user_id IN (
  SELECT id FROM public.profiles 
  WHERE email LIKE '%alice.smith.%@gmail.com' 
  OR email LIKE '%david.chen.%@gmail.com' 
  OR email LIKE '%sarah.johnson.%@gmail.com'
);

DELETE FROM public.profiles 
WHERE email LIKE '%alice.smith.%@gmail.com' 
OR email LIKE '%david.chen.%@gmail.com' 
OR email LIKE '%sarah.johnson.%@gmail.com';