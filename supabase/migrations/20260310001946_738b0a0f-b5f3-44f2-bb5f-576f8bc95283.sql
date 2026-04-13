-- 1. Grant admin + mentor access for lori@loridanielfalk.art
UPDATE public.profiles 
SET is_admin = true, 
    is_mentor = true, 
    account_type = 'mentor', 
    has_completed_onboarding = true,
    updated_at = now()
WHERE id = '9438b298-37dd-44d6-9b70-b59041bc5b73';

-- Add admin role
INSERT INTO public.user_roles (user_id, role)
VALUES ('9438b298-37dd-44d6-9b70-b59041bc5b73', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Add mentor role  
INSERT INTO public.user_roles (user_id, role)
VALUES ('9438b298-37dd-44d6-9b70-b59041bc5b73', 'mentor')
ON CONFLICT (user_id, role) DO NOTHING;

-- 2. Create missing profile for lori@head2hearthealing.com (auth user exists but no profile)
INSERT INTO public.profiles (id, email, full_name, is_admin, is_mentor, account_type, has_completed_onboarding, account_status)
VALUES (
  'c6ec58a1-344c-4269-a3b9-9f69991a8cc3',
  'lori@head2hearthealing.com',
  'Lori Daniel Falk',
  false,
  true,
  'mentor',
  true,
  'active'
)
ON CONFLICT (id) DO UPDATE SET
  email = 'lori@head2hearthealing.com',
  full_name = 'Lori Daniel Falk',
  is_mentor = true,
  account_type = 'mentor',
  has_completed_onboarding = true,
  account_status = 'active',
  updated_at = now();