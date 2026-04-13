-- 1. Create pending verification requests for existing users
INSERT INTO public.mentor_verification_requests (user_id, full_name, email, bio, why_mentor, expertise_areas, company, job_title, years_of_experience, mentorship_approach, status)
VALUES 
  ('47aedf61-3536-4c9e-9445-d04672d998ef', 'Harry Castaner', 'harrycastaner@gmail.com', 
   'Experienced life coach dedicated to helping individuals unlock their potential and achieve personal growth.', 
   'I believe everyone deserves guidance on their journey to self-discovery.',
   ARRAY['Life Coaching', 'Personal Development'], 'Independent Coach', 'Life Coach', 10, 
   'Empowering individuals to discover their full potential through personalized guidance.', 'pending'),
  
  ('c6ec58a1-344c-4269-a3b9-9f69991a8cc3', 'Lori Falk', 'lori@head2hearthealing.com', 
   'Holistic wellness practitioner with 15+ years helping clients achieve mind-body-spirit alignment.',
   'My calling is to guide others through their healing journey with compassion.',
   ARRAY['Healing', 'Wellness', 'Spiritual Growth'], 'Head2Heart Healing', 'Wellness Coach', 15, 
   'Holistic approach to healing and personal transformation.', 'pending'),
  
  ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'Abel Prieto', 'abelprieto@me.com', 
   'Strategic business consultant helping entrepreneurs build sustainable, thriving businesses.',
   'I want to share the lessons I have learned to help others succeed faster.',
   ARRAY['Business Strategy', 'Entrepreneurship'], 'Prieto Consulting', 'Business Consultant', 12, 
   'Strategic mentorship for entrepreneurs and business leaders.', 'pending')
ON CONFLICT DO NOTHING;

-- 2. Delete Kyle Pernell's profile
DELETE FROM public.profiles WHERE id = '9d3fd06a-6faf-46d1-b512-f399874fec63';