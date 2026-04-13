-- Add sample demo mentors and founders to populate the directory
-- This will create a demo-worthy experience as requested in QA review

-- First, insert sample mentor profiles with proper UUIDs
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

-- Store the mentor IDs for verification records
DO $$
DECLARE
  sarah_id UUID;
  marcus_id UUID;
  emily_id UUID;
  james_id UUID;
  alexandra_id UUID;
  david_id UUID;
  maria_id UUID;
BEGIN
  -- Get the IDs of the mentors we just created
  SELECT id INTO sarah_id FROM public.profiles WHERE email = 'sarah.chen@demo.com';
  SELECT id INTO marcus_id FROM public.profiles WHERE email = 'marcus.rodriguez@demo.com';
  SELECT id INTO emily_id FROM public.profiles WHERE email = 'emily.watson@demo.com';
  SELECT id INTO james_id FROM public.profiles WHERE email = 'james.park@demo.com';
  SELECT id INTO alexandra_id FROM public.profiles WHERE email = 'alexandra.sterling@demo.com';
  SELECT id INTO david_id FROM public.profiles WHERE email = 'david.kim@demo.com';
  SELECT id INTO maria_id FROM public.profiles WHERE email = 'maria.gonzalez@demo.com';

  -- Add mentor verification records
  INSERT INTO public.mentor_verification_requests (
    user_id, full_name, email, bio, job_title, company, years_of_experience, expertise_areas,
    linkedin_url, why_mentor, mentorship_approach, availability, status, reviewed_at, created_at, submitted_at
  ) VALUES
  (sarah_id, 'Sarah Chen', 'sarah.chen@demo.com', 'Senior Software Engineer at Google with 8+ years of experience.',
   'Senior Software Engineer', 'Google', 8, 
   ARRAY['Software Development', 'Full-Stack Engineering', 'Career Development', 'Technical Leadership', 'JavaScript', 'React', 'Node.js'],
   'https://linkedin.com/in/sarahchen', 'I want to give back to the tech community by helping junior developers.',
   'Hands-on mentoring with practical projects and career planning.', 'Weekday evenings and weekends',
   'approved', NOW() - INTERVAL '30 days', NOW() - INTERVAL '35 days', NOW() - INTERVAL '35 days'),
   
  (marcus_id, 'Marcus Rodriguez', 'marcus.rodriguez@demo.com', 'Product Marketing Manager at Microsoft.',
   'Product Marketing Manager', 'Microsoft', 7,
   ARRAY['Product Marketing', 'Growth Strategy', 'B2B SaaS', 'Digital Marketing', 'Go-to-Market', 'Customer Research'],
   'https://linkedin.com/in/marcusrodriguez', 'Help others find their path in product and marketing.',
   'Practical frameworks, real-world case studies, and actionable strategies.', 'Flexible, including evenings',
   'approved', NOW() - INTERVAL '45 days', NOW() - INTERVAL '50 days', NOW() - INTERVAL '50 days'),
   
  (emily_id, 'Dr. Emily Watson', 'emily.watson@demo.com', 'Clinical Psychologist and Executive Coach.',
   'Clinical Psychologist & Executive Coach', 'Private Practice', 15,
   ARRAY['Leadership Development', 'Executive Coaching', 'Stress Management', 'Workplace Wellness', 'Psychology', 'Mental Health'],
   'https://linkedin.com/in/dremilywatson', 'Help people unlock their leadership potential.',
   'Evidence-based coaching techniques with personalized development plans.', 'Weekdays and some evenings',
   'approved', NOW() - INTERVAL '60 days', NOW() - INTERVAL '65 days', NOW() - INTERVAL '65 days'),
   
  (james_id, 'James Park', 'james.park@demo.com', 'Former startup founder turned VC.',
   'Partner', 'Andreessen Horowitz', 12,
   ARRAY['Venture Capital', 'Startup Strategy', 'Fundraising', 'Team Building', 'Product-Market Fit', 'Scaling Companies'],
   'https://linkedin.com/in/jamespark', 'Help founders avoid mistakes and build successful companies.',
   'Strategic guidance based on real experience and network connections.', 'Flexible schedule',
   'approved', NOW() - INTERVAL '20 days', NOW() - INTERVAL '25 days', NOW() - INTERVAL '25 days'),
   
  (alexandra_id, 'Alexandra Sterling', 'alexandra.sterling@demo.com', 'Serial entrepreneur and Forbes 30 Under 30 alumna.',
   'Founder & Managing Partner', 'Sterling Ventures', 10,
   ARRAY['Entrepreneurship', 'Fintech', 'Healthtech', 'Social Impact', 'Fundraising', 'Female Leadership', 'Angel Investing'],
   'https://linkedin.com/in/alexandrasterling', 'Support the next generation of entrepreneurs, especially women in tech.',
   'Comprehensive support including strategic planning and investor network access.', 'Very flexible - committed to platform',
   'approved', NOW() - INTERVAL '180 days', NOW() - INTERVAL '185 days', NOW() - INTERVAL '185 days'),
   
  (david_id, 'David Kim', 'david.kim@demo.com', 'Chief Technology Officer at Stripe.',
   'Chief Technology Officer', 'Stripe', 14,
   ARRAY['Engineering Leadership', 'System Architecture', 'Team Scaling', 'Technical Strategy', 'Fintech', 'Distributed Systems'],
   'https://linkedin.com/in/davidkim', 'Help engineers and technical leaders reach their full potential.',
   'Focus on technical excellence and leadership development.', 'Available regularly for founding members',
   'approved', NOW() - INTERVAL '170 days', NOW() - INTERVAL '175 days', NOW() - INTERVAL '175 days'),
   
  (maria_id, 'Maria Gonzalez', 'maria.gonzalez@demo.com', 'Global Head of Diversity & Inclusion at Tesla.',
   'Global Head of Diversity & Inclusion', 'Tesla', 12,
   ARRAY['Diversity & Inclusion', 'Organizational Change', 'Leadership Development', 'Cultural Transformation', 'HR Strategy', 'Inclusive Leadership'],
   'https://linkedin.com/in/mariagonzalez', 'Help build a diverse and inclusive mentorship community.',
   'Data-driven insights with empathetic leadership for sustainable change.', 'Highly available for platform growth',
   'approved', NOW() - INTERVAL '160 days', NOW() - INTERVAL '165 days', NOW() - INTERVAL '165 days');
END $$;