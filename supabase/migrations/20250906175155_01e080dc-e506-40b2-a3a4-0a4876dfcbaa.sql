-- Create a test founder user for testing purposes
-- This simulates what the founder signup form would create

-- First, let's create a test user profile
INSERT INTO public.profiles (
  id,
  full_name,
  email,
  account_type,
  is_mentor,
  is_founding_member,
  membership_type,
  mentor_verification_status,
  verified_at,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'Test Founder',
  'test.founder@findyourmentor.com',
  'mentor',
  true,
  true,
  'founder',
  'approved',
  now(),
  now(),
  now()
) RETURNING id;

-- Get the test user ID for the verification request
-- We'll use a placeholder UUID since we can't easily capture the returned ID
-- In a real scenario, this would be handled by the application code

WITH test_user AS (
  SELECT id FROM public.profiles 
  WHERE email = 'test.founder@findyourmentor.com' 
  AND full_name = 'Test Founder'
  LIMIT 1
)
INSERT INTO public.mentor_verification_requests (
  user_id,
  full_name,
  email,
  bio,
  job_title,
  company,
  years_of_experience,
  expertise_areas,
  linkedin_url,
  why_mentor,
  mentorship_approach,
  achievements,
  certifications,
  availability,
  status,
  reviewed_at,
  reviewed_by,
  submitted_at
) SELECT 
  test_user.id,
  'Test Founder',
  'test.founder@findyourmentor.com',
  'This is a test founder profile created to verify that the founder signup system is working correctly. I am passionate about mentorship and building communities.',
  'Senior Software Engineer',
  'Test Company Inc.',
  8,
  ARRAY['Software Engineering', 'Leadership & Management', 'Team Building'],
  'https://linkedin.com/in/testfounder',
  'I want to mentor because I believe in giving back to the community and helping others grow in their careers.',
  'I take a collaborative and supportive approach to mentorship, focusing on practical guidance and career development.',
  'Led multiple engineering teams, Built successful products, Mentored 20+ junior developers',
  'AWS Certified Solutions Architect',
  'Weekends and evenings, flexible schedule',
  'approved',
  now(),
  test_user.id,
  now()
FROM test_user;