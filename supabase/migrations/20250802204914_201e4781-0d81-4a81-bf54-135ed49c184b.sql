-- Create the admin user with a valid account_type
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
  'finder',  -- Using 'finder' as the base account type since 'admin' seems not allowed
  now(),
  now()
);