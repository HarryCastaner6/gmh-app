-- Remove admin role from lori@loridanielfalk.art (should only be mentor/guide)
DELETE FROM public.user_roles 
WHERE user_id = '9438b298-37dd-44d6-9b70-b59041bc5b73' AND role = 'admin';

-- Remove is_admin flag from lori@loridanielfalk.art profile
UPDATE public.profiles 
SET is_admin = false, updated_at = now()
WHERE id = '9438b298-37dd-44d6-9b70-b59041bc5b73';

-- Ensure lori.falk@me.com has is_admin = true
UPDATE public.profiles 
SET is_admin = true, updated_at = now()
WHERE id = '5057c1b4-bf20-45a0-8be8-5d26e99fdc64';