-- Set admin + mentor for lori.falk@me.com
UPDATE public.profiles 
SET is_admin = true, 
    is_mentor = true, 
    account_type = 'mentor', 
    has_completed_onboarding = true,
    updated_at = now()
WHERE id = '5057c1b4-bf20-45a0-8be8-5d26e99fdc64';

INSERT INTO public.user_roles (user_id, role)
VALUES ('5057c1b4-bf20-45a0-8be8-5d26e99fdc64', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

INSERT INTO public.user_roles (user_id, role)
VALUES ('5057c1b4-bf20-45a0-8be8-5d26e99fdc64', 'mentor')
ON CONFLICT (user_id, role) DO NOTHING;

-- Also add mentor role for lori@head2hearthealing.com
INSERT INTO public.user_roles (user_id, role)
VALUES ('c6ec58a1-344c-4269-a3b9-9f69991a8cc3', 'mentor')
ON CONFLICT (user_id, role) DO NOTHING;