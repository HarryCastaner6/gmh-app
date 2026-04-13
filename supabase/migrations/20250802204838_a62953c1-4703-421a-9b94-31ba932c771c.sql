-- First, let's check if we need to create an admin user
-- We'll create the user and set them as admin in the profiles table

-- Insert admin user into profiles table (this will be the reference for admin privileges)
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
) ON CONFLICT (email) DO UPDATE SET
  is_admin = true,
  account_type = 'admin',
  updated_at = now();