-- Now update Harry's profile with admin status and title
UPDATE public.profiles 
SET 
  is_admin = true,
  full_name = 'Harry Castaner',
  job_title = 'Chief Product Officer'
WHERE id = '47aedf61-3536-4c9e-9445-d04672d998ef';