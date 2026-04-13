-- Create a demo user progress and goals for testing
-- Note: This will only work if there are actual user profiles in the system

-- Insert sample progress for the first user (if exists)
INSERT INTO public.user_course_progress (user_id, course_id, status, progress_percentage, started_at, last_accessed_at, time_spent_minutes)
SELECT 
  p.id as user_id,
  ac.id as course_id,
  CASE 
    WHEN ROW_NUMBER() OVER (PARTITION BY p.id ORDER BY ac.order_index) = 1 THEN 'completed'
    WHEN ROW_NUMBER() OVER (PARTITION BY p.id ORDER BY ac.order_index) = 2 THEN 'in_progress'
    ELSE 'not_started'
  END as status,
  CASE 
    WHEN ROW_NUMBER() OVER (PARTITION BY p.id ORDER BY ac.order_index) = 1 THEN 100
    WHEN ROW_NUMBER() OVER (PARTITION BY p.id ORDER BY ac.order_index) = 2 THEN 65
    ELSE 0
  END as progress_percentage,
  NOW() - INTERVAL '7 days' as started_at,
  NOW() - INTERVAL '1 day' as last_accessed_at,
  CASE 
    WHEN ROW_NUMBER() OVER (PARTITION BY p.id ORDER BY ac.order_index) = 1 THEN 90
    WHEN ROW_NUMBER() OVER (PARTITION BY p.id ORDER BY ac.order_index) = 2 THEN 45
    ELSE 0
  END as time_spent_minutes
FROM public.profiles p
CROSS JOIN public.academy_courses ac
WHERE p.account_type = ac.course_type
  AND p.id IN (
    SELECT id FROM public.profiles 
    WHERE is_admin = false 
    ORDER BY created_at 
    LIMIT 3
  )
ON CONFLICT (user_id, course_id) DO NOTHING;

-- Insert sample learning goals
INSERT INTO public.learning_goals (user_id, title, description, status, priority, target_date)
SELECT 
  p.id,
  'Complete Personal Development Foundation',
  'Master the basics of personal development and goal setting within the next month',
  'active',
  'high',
  (NOW() + INTERVAL '30 days')::date
FROM public.profiles p
WHERE p.is_admin = false
  AND p.id IN (
    SELECT id FROM public.profiles 
    ORDER BY created_at 
    LIMIT 3
  )
ON CONFLICT DO NOTHING;

INSERT INTO public.learning_goals (user_id, title, description, status, priority, target_date)
SELECT 
  p.id,
  'Improve Communication Skills',
  'Enhance my communication abilities for better professional relationships',
  'active',
  'medium',
  (NOW() + INTERVAL '60 days')::date
FROM public.profiles p
WHERE p.is_admin = false
  AND p.id IN (
    SELECT id FROM public.profiles 
    ORDER BY created_at 
    LIMIT 3
  )
ON CONFLICT DO NOTHING;

-- Insert sample achievements for completed courses
INSERT INTO public.learning_achievements (user_id, achievement_type, title, description, points, course_id)
SELECT DISTINCT
  ucp.user_id,
  'course_completion',
  'Course Completion: ' || ac.title,
  'Successfully completed the course: ' || ac.title,
  100,
  ucp.course_id
FROM public.user_course_progress ucp
JOIN public.academy_courses ac ON ucp.course_id = ac.id
WHERE ucp.status = 'completed'
ON CONFLICT DO NOTHING;