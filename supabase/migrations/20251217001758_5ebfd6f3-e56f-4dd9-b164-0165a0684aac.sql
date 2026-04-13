-- Add onboarding test access flag to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS can_test_onboarding boolean DEFAULT false;

-- Grant onboarding test access to Sophia, Lori, and Harry
UPDATE profiles SET can_test_onboarding = true
WHERE email IN (
  'sophiaerik@me.com',
  'sophiaerik@gmail.com', 
  'sophia@findyourmentor.com',
  'lori@head2hearthealing.com',
  'lori.falk@me.com',
  'harrycastaner@gmail.com'
);