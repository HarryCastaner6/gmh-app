-- Create the admin user in profiles table
-- Since there's no unique constraint on email, we'll just insert directly
INSERT INTO public.profiles (
  id, 
  email, 
  full_name, 
  is_admin, 
  account_type,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'harrycastaner@gmail.com',
  'Harry Castaner',
  true,
  'admin',
  now(),
  now()
);