-- Fix profiles table to auto-generate UUIDs and add demo data

-- First, ensure the id column has a default UUID generator
ALTER TABLE public.profiles ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- Now insert sample mentor profiles (the id will be auto-generated)
INSERT INTO public.profiles (
  full_name, 
  email,
  bio,
  account_type,
  is_mentor,
  mentor_verification_status,
  verified_at,
  mentor_rating,
  total_mentees,
  is_founding_member,
  avatar_url,
  created_at
) VALUES 
-- Verified Mentors
(
  'Sarah Chen',
  'sarah.chen@demo.com',
  'Senior Software Engineer at Google with 8+ years of experience in full-stack development. Passionate about mentoring junior developers and helping them navigate their career paths.',
  'mentor',
  true,
  'approved',
  NOW() - INTERVAL '30 days',
  4.8,
  23,
  false,
  'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face',
  NOW() - INTERVAL '90 days'
),
(
  'Marcus Rodriguez',
  'marcus.rodriguez@demo.com',
  'Product Marketing Manager at Microsoft with expertise in B2B SaaS, growth strategy, and digital marketing. Love helping entrepreneurs validate and scale their business ideas.',
  'mentor',
  true,
  'approved',
  NOW() - INTERVAL '45 days',
  4.9,
  31,
  false,
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
  NOW() - INTERVAL '120 days'
),
(
  'Dr. Emily Watson',
  'emily.watson@demo.com',
  'Clinical Psychologist and Executive Coach specializing in leadership development, stress management, and workplace wellness. 15+ years helping professionals overcome challenges.',
  'mentor',
  true,
  'approved',
  NOW() - INTERVAL '60 days',
  4.7,
  45,
  false,
  'https://images.unsplash.com/photo-1559209172-e6b2eabb134c?w=400&h=400&fit=crop&crop=face',
  NOW() - INTERVAL '150 days'
),
(
  'James Park',
  'james.park@demo.com',
  'Former startup founder (2 exits) turned VC at Andreessen Horowitz. Expert in fundraising, startup strategy, and building high-performing teams. Happy to help founders scale.',
  'mentor',
  true,
  'approved',
  NOW() - INTERVAL '20 days',
  5.0,
  18,
  false,
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
  NOW() - INTERVAL '75 days'
),
-- Founding Members
(
  'Alexandra Sterling',
  'alexandra.sterling@demo.com',
  'Serial entrepreneur and Forbes 30 Under 30 alumna. Built and sold 3 companies in fintech and healthtech. Currently investing in early-stage startups focused on social impact.',
  'mentor',
  true,
  'approved',
  NOW() - INTERVAL '180 days',
  4.9,
  67,
  true,
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face',
  NOW() - INTERVAL '200 days'
),
(
  'David Kim',
  'david.kim@demo.com',
  'Chief Technology Officer at Stripe, former Engineering Director at Facebook. Deep expertise in scaling engineering teams, system architecture, and technical leadership.',
  'mentor',
  true,
  'approved',
  NOW() - INTERVAL '170 days',
  4.8,
  89,
  true,
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face',
  NOW() - INTERVAL '220 days'
),
(
  'Maria Gonzalez',
  'maria.gonzalez@demo.com',
  'Global Head of Diversity & Inclusion at Tesla. 12+ years driving organizational change, building inclusive cultures, and developing diverse talent pipelines across Fortune 500 companies.',
  'mentor',
  true,
  'approved',
  NOW() - INTERVAL '160 days',
  4.9,
  102,
  true,
  'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=400&fit=crop&crop=face',
  NOW() - INTERVAL '210 days'
);

-- Add mentor verification records for each mentor
INSERT INTO public.mentor_verification_requests (
  user_id, full_name, email, bio, job_title, company, years_of_experience, expertise_areas,
  linkedin_url, why_mentor, mentorship_approach, availability, status, reviewed_at, created_at, submitted_at
)
SELECT 
  p.id, p.full_name, p.email, 
  CASE p.full_name
    WHEN 'Sarah Chen' THEN 'Senior Software Engineer at Google with 8+ years of experience.'
    WHEN 'Marcus Rodriguez' THEN 'Product Marketing Manager at Microsoft.'
    WHEN 'Dr. Emily Watson' THEN 'Clinical Psychologist and Executive Coach.'
    WHEN 'James Park' THEN 'Former startup founder turned VC.'
    WHEN 'Alexandra Sterling' THEN 'Serial entrepreneur and Forbes 30 Under 30 alumna.'
    WHEN 'David Kim' THEN 'Chief Technology Officer at Stripe.'
    WHEN 'Maria Gonzalez' THEN 'Global Head of Diversity & Inclusion at Tesla.'
  END as bio,
  CASE p.full_name
    WHEN 'Sarah Chen' THEN 'Senior Software Engineer'
    WHEN 'Marcus Rodriguez' THEN 'Product Marketing Manager'  
    WHEN 'Dr. Emily Watson' THEN 'Clinical Psychologist & Executive Coach'
    WHEN 'James Park' THEN 'Partner'
    WHEN 'Alexandra Sterling' THEN 'Founder & Managing Partner'
    WHEN 'David Kim' THEN 'Chief Technology Officer'
    WHEN 'Maria Gonzalez' THEN 'Global Head of Diversity & Inclusion'
  END as job_title,
  CASE p.full_name
    WHEN 'Sarah Chen' THEN 'Google'
    WHEN 'Marcus Rodriguez' THEN 'Microsoft'
    WHEN 'Dr. Emily Watson' THEN 'Private Practice'
    WHEN 'James Park' THEN 'Andreessen Horowitz'
    WHEN 'Alexandra Sterling' THEN 'Sterling Ventures'
    WHEN 'David Kim' THEN 'Stripe'
    WHEN 'Maria Gonzalez' THEN 'Tesla'
  END as company,
  CASE p.full_name
    WHEN 'Sarah Chen' THEN 8
    WHEN 'Marcus Rodriguez' THEN 7
    WHEN 'Dr. Emily Watson' THEN 15
    WHEN 'James Park' THEN 12
    WHEN 'Alexandra Sterling' THEN 10
    WHEN 'David Kim' THEN 14
    WHEN 'Maria Gonzalez' THEN 12
  END as years_of_experience,
  CASE p.full_name
    WHEN 'Sarah Chen' THEN ARRAY['Software Development', 'Full-Stack Engineering', 'Career Development', 'Technical Leadership']
    WHEN 'Marcus Rodriguez' THEN ARRAY['Product Marketing', 'Growth Strategy', 'B2B SaaS', 'Digital Marketing']
    WHEN 'Dr. Emily Watson' THEN ARRAY['Leadership Development', 'Executive Coaching', 'Stress Management', 'Workplace Wellness']
    WHEN 'James Park' THEN ARRAY['Venture Capital', 'Startup Strategy', 'Fundraising', 'Team Building']
    WHEN 'Alexandra Sterling' THEN ARRAY['Entrepreneurship', 'Fintech', 'Healthtech', 'Social Impact', 'Female Leadership']
    WHEN 'David Kim' THEN ARRAY['Engineering Leadership', 'System Architecture', 'Team Scaling', 'Technical Strategy']
    WHEN 'Maria Gonzalez' THEN ARRAY['Diversity & Inclusion', 'Organizational Change', 'Leadership Development', 'Cultural Transformation']
  END as expertise_areas,
  'https://linkedin.com/in/' || LOWER(REPLACE(p.full_name, ' ', '')) as linkedin_url,
  'Passionate about mentoring and giving back to the community.' as why_mentor,
  'Personalized approach focused on practical results and long-term growth.' as mentorship_approach,
  'Flexible scheduling to accommodate mentees.' as availability,
  'approved' as status,
  p.verified_at as reviewed_at,
  p.created_at - INTERVAL '5 days' as created_at,
  p.created_at - INTERVAL '5 days' as submitted_at
FROM public.profiles p
WHERE p.email LIKE '%@demo.com';