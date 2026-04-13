-- Fix Harry Castaner's mentor status so his profile is accessible
UPDATE public.profiles 
SET is_mentor = true, 
    mentor_verification_status = 'approved'
WHERE id = '47aedf61-3536-4c9e-9445-d04672d998ef';

-- Also update the other mentors who need approval
UPDATE public.profiles 
SET mentor_verification_status = 'approved'
WHERE id IN (
  'afdd6efd-4c21-408f-a781-1160e2c78bd5',  -- Lori Falk
  'db548962-80b9-4d96-be2f-670233c2f622'   -- Sophia Erik
);