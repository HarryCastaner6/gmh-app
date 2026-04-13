-- Add sample demo mentors and founders to populate the directory
-- This will create a demo-worthy experience as requested in QA review

-- First, insert sample mentor profiles
INSERT INTO public.profiles (
  id, 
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
  'a1b2c3d4-e5f6-7890-1234-567890abcdef',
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
  'b2c3d4e5-f6g7-8901-2345-678901bcdefg',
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
  'c3d4e5f6-g7h8-9012-3456-789012cdefgh',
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
  'd4e5f6g7-h8i9-0123-4567-890123defghi',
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
  'e5f6g7h8-i9j0-1234-5678-901234efghij',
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
  'f6g7h8i9-j0k1-2345-6789-012345fghijk',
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
  'g7h8i9j0-k1l2-3456-7890-123456ghijkl',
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
  availability,
  status,
  reviewed_at,
  created_at,
  submitted_at
) VALUES
-- Sarah Chen
(
  'a1b2c3d4-e5f6-7890-1234-567890abcdef',
  'Sarah Chen',
  'sarah.chen@demo.com',
  'Senior Software Engineer at Google with 8+ years of experience in full-stack development.',
  'Senior Software Engineer',
  'Google',
  8,
  ARRAY['Software Development', 'Full-Stack Engineering', 'Career Development', 'Technical Leadership', 'JavaScript', 'React', 'Node.js'],
  'https://linkedin.com/in/sarahchen',
  'I want to give back to the tech community by helping junior developers avoid common pitfalls and accelerate their career growth.',
  'I believe in hands-on mentoring with practical projects, regular code reviews, and career planning sessions.',
  'Weekday evenings and weekends',
  'approved',
  NOW() - INTERVAL '30 days',
  NOW() - INTERVAL '35 days',
  NOW() - INTERVAL '35 days'
),
-- Marcus Rodriguez
(
  'b2c3d4e5-f6g7-8901-2345-678901bcdefg',
  'Marcus Rodriguez',
  'marcus.rodriguez@demo.com',
  'Product Marketing Manager at Microsoft with expertise in B2B SaaS and growth strategy.',
  'Product Marketing Manager',
  'Microsoft',
  7,
  ARRAY['Product Marketing', 'Growth Strategy', 'B2B SaaS', 'Digital Marketing', 'Go-to-Market', 'Customer Research'],
  'https://linkedin.com/in/marcusrodriguez',
  'Having navigated multiple career transitions, I want to help others find their path in product and marketing.',
  'I focus on practical frameworks, real-world case studies, and actionable strategies that drive results.',
  'Flexible, including evenings',
  'approved',
  NOW() - INTERVAL '45 days',
  NOW() - INTERVAL '50 days',
  NOW() - INTERVAL '50 days'
),
-- Dr. Emily Watson
(
  'c3d4e5f6-g7h8-9012-3456-789012cdefgh',
  'Dr. Emily Watson',
  'emily.watson@demo.com',
  'Clinical Psychologist and Executive Coach specializing in leadership development.',
  'Clinical Psychologist & Executive Coach',
  'Private Practice',
  15,
  ARRAY['Leadership Development', 'Executive Coaching', 'Stress Management', 'Workplace Wellness', 'Psychology', 'Mental Health'],
  'https://linkedin.com/in/dremilywatson',
  'I believe everyone has the potential to lead effectively and live fulfilling lives. Mentoring allows me to help people unlock that potential.',
  'I use evidence-based coaching techniques combined with psychological insights to create personalized development plans.',
  'Weekdays and some evenings',
  'approved',
  NOW() - INTERVAL '60 days',
  NOW() - INTERVAL '65 days',
  NOW() - INTERVAL '65 days'
),
-- James Park
(
  'd4e5f6g7-h8i9-0123-4567-890123defghi',
  'James Park',
  'james.park@demo.com',
  'Former startup founder (2 exits) turned VC at Andreessen Horowitz.',
  'Partner',
  'Andreessen Horowitz',
  12,
  ARRAY['Venture Capital', 'Startup Strategy', 'Fundraising', 'Team Building', 'Product-Market Fit', 'Scaling Companies'],
  'https://linkedin.com/in/jamespark',
  'Having been through the entrepreneurial journey multiple times, I want to help founders avoid common mistakes and build successful companies.',
  'I provide strategic guidance based on real experience, connect mentees with relevant networks, and focus on practical execution.',
  'Flexible schedule',
  'approved',
  NOW() - INTERVAL '20 days',
  NOW() - INTERVAL '25 days',
  NOW() - INTERVAL '25 days'
),
-- Alexandra Sterling (Founding Member)
(
  'e5f6g7h8-i9j0-1234-5678-901234efghij',
  'Alexandra Sterling',
  'alexandra.sterling@demo.com',
  'Serial entrepreneur and Forbes 30 Under 30 alumna.',
  'Founder & Managing Partner',
  'Sterling Ventures',
  10,
  ARRAY['Entrepreneurship', 'Fintech', 'Healthtech', 'Social Impact', 'Fundraising', 'Female Leadership', 'Angel Investing'],
  'https://linkedin.com/in/alexandrasterling',
  'As a founding member, I want to help build this community and support the next generation of entrepreneurs, especially women in tech.',
  'I offer comprehensive support including strategic planning, fundraising guidance, and access to my investor network.',
  'Very flexible - committed to the platform',
  'approved',
  NOW() - INTERVAL '180 days',
  NOW() - INTERVAL '185 days',
  NOW() - INTERVAL '185 days'
),
-- David Kim (Founding Member)
(
  'f6g7h8i9-j0k1-2345-6789-012345fghijk',
  'David Kim',
  'david.kim@demo.com',
  'Chief Technology Officer at Stripe, former Engineering Director at Facebook.',
  'Chief Technology Officer',
  'Stripe',
  14,
  ARRAY['Engineering Leadership', 'System Architecture', 'Team Scaling', 'Technical Strategy', 'Fintech', 'Distributed Systems'],
  'https://linkedin.com/in/davidkim',
  'Technology has the power to transform lives. As a founding member, I want to help engineers and technical leaders reach their full potential.',
  'I focus on technical excellence, leadership development, and building systems that scale both technically and organizationally.',
  'Available regularly for founding members',
  'approved',
  NOW() - INTERVAL '170 days',
  NOW() - INTERVAL '175 days',
  NOW() - INTERVAL '175 days'
),
-- Maria Gonzalez (Founding Member)
(
  'g7h8i9j0-k1l2-3456-7890-123456ghijkl',
  'Maria Gonzalez',
  'maria.gonzalez@demo.com',
  'Global Head of Diversity & Inclusion at Tesla.',
  'Global Head of Diversity & Inclusion',
  'Tesla',
  12,
  ARRAY['Diversity & Inclusion', 'Organizational Change', 'Leadership Development', 'Cultural Transformation', 'HR Strategy', 'Inclusive Leadership'],
  'https://linkedin.com/in/mariagonzalez',
  'Creating inclusive workplaces is my passion. As a founding member, I want to help build a diverse and inclusive mentorship community.',
  'I combine data-driven insights with empathetic leadership to create sustainable change and help individuals thrive in diverse environments.',
  'Highly available for platform growth',
  'approved',
  NOW() - INTERVAL '160 days',
  NOW() - INTERVAL '165 days',
  NOW() - INTERVAL '165 days'
);

-- Add some sample mentor matches and interactions to show activity
INSERT INTO public.mentor_matches (finder_id, mentor_id, status, match_date)
SELECT 
  p1.id as finder_id,
  p2.id as mentor_id,
  'active' as status,
  NOW() - INTERVAL '10 days' as match_date
FROM public.profiles p1
CROSS JOIN public.profiles p2
WHERE p1.account_type = 'finder' 
  AND p2.is_mentor = true 
  AND p1.is_admin = false
  AND p2.id IN (
    'a1b2c3d4-e5f6-7890-1234-567890abcdef',
    'b2c3d4e5-f6g7-8901-2345-678901bcdefg'
  )
LIMIT 6;

-- Add some sample mentorship sessions
INSERT INTO public.mentorship_sessions (mentor_id, mentee_id, scheduled_at, status, session_type, agenda)
SELECT 
  mm.mentor_id,
  mm.finder_id,
  NOW() + INTERVAL '3 days' as scheduled_at,
  'scheduled' as status,
  'regular' as session_type,
  'Career planning and goal setting session' as agenda
FROM public.mentor_matches mm
LIMIT 3;