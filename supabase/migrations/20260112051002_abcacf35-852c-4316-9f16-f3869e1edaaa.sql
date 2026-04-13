-- Ensure Harry has the admin role in user_roles table
INSERT INTO public.user_roles (user_id, role)
VALUES ('47aedf61-3536-4c9e-9445-d04672d998ef', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;