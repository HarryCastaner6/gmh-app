-- Create the second admin user account
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'support@dreams2realityuniversity.com',
  crypt('Goated1994!', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Support Dreams2Reality", "email": "support@dreams2realityuniversity.com"}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (email) DO UPDATE SET
  encrypted_password = crypt('Goated1994!', gen_salt('bf')),
  updated_at = NOW();

-- Create profile for the support user
INSERT INTO public.profiles (
  id,
  email,
  full_name,
  is_admin,
  account_type,
  created_at,
  updated_at
) VALUES (
  (SELECT id FROM auth.users WHERE email = 'support@dreams2realityuniversity.com'),
  'support@dreams2realityuniversity.com',
  'Support Dreams2Reality',
  true,
  'mentor',
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  is_admin = true,
  updated_at = NOW();