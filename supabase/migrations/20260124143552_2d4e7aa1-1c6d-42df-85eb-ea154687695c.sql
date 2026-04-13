-- Add admin role to Sophia Erik's account
INSERT INTO public.user_roles (user_id, role)
VALUES ('6ba0aa1a-a4ec-4e80-85f3-26a8b3a20100', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Also update is_admin flag on profile for backwards compatibility
UPDATE public.profiles 
SET is_admin = true 
WHERE id = '6ba0aa1a-a4ec-4e80-85f3-26a8b3a20100';