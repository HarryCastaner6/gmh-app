-- First, let's check if user_course_progress table exists, if not create it
CREATE TABLE IF NOT EXISTS public.user_course_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  course_id UUID NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  progress_percentage INTEGER NOT NULL DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  time_spent_minutes INTEGER NOT NULL DEFAULT 0,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  last_accessed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, course_id)
);

-- Enable RLS
ALTER TABLE public.user_course_progress ENABLE ROW LEVEL SECURITY;

-- Create policies for user_course_progress
CREATE POLICY "Users can view their own course progress" 
ON public.user_course_progress 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own course progress" 
ON public.user_course_progress 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own course progress" 
ON public.user_course_progress 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all course progress" 
ON public.user_course_progress 
FOR ALL 
USING (is_admin());

-- Add some sample Academy courses
INSERT INTO public.academy_courses (title, description, content, course_type, difficulty_level, duration_minutes, is_published, order_index, learning_objectives, prerequisites) VALUES
('Leadership Fundamentals', 'Master the core principles of effective leadership in modern organizations.', 'A comprehensive course covering leadership styles, communication, decision-making, and team management.', 'mentor', 'beginner', 120, true, 1, ARRAY['Understand different leadership styles', 'Develop effective communication skills', 'Learn to make strategic decisions', 'Build high-performing teams'], ARRAY[]::text[]),

('Career Transition Mastery', 'Navigate career changes with confidence and strategic planning.', 'Learn proven strategies for successful career transitions, from preparation to execution.', 'finder', 'intermediate', 90, true, 2, ARRAY['Identify career transition opportunities', 'Develop transition strategies', 'Build professional networks', 'Master interview techniques'], ARRAY['Basic understanding of career planning']),

('Executive Presence & Communication', 'Develop the executive presence that commands respect and drives results.', 'Advanced communication techniques for senior leaders and aspiring executives.', 'mentor', 'advanced', 150, true, 3, ARRAY['Build executive presence', 'Master persuasive communication', 'Handle difficult conversations', 'Lead organizational change'], ARRAY['Leadership experience', '5+ years management experience']),

('Personal Branding for Professionals', 'Create a powerful personal brand that opens doors and creates opportunities.', 'Strategic approach to building and maintaining your professional brand across all channels.', 'finder', 'beginner', 75, true, 4, ARRAY['Define your unique value proposition', 'Create consistent brand messaging', 'Leverage social media effectively', 'Build thought leadership'], ARRAY[]::text[]),

('Mentoring Excellence', 'Become an exceptional mentor who transforms lives and careers.', 'Comprehensive training on effective mentoring techniques and relationship building.', 'mentor', 'intermediate', 105, true, 5, ARRAY['Understand mentoring best practices', 'Develop coaching skills', 'Set effective goals', 'Build lasting mentor relationships'], ARRAY['Previous mentoring experience helpful']),

('Interview Mastery Workshop', 'Master the art of interviewing to land your dream job.', 'Advanced interview techniques, salary negotiation, and follow-up strategies.', 'finder', 'intermediate', 60, true, 6, ARRAY['Prepare compelling interview answers', 'Handle difficult questions', 'Negotiate salary effectively', 'Build rapport with interviewers'], ARRAY['Resume writing basics']),

('Strategic Thinking for Leaders', 'Develop strategic thinking capabilities to drive organizational success.', 'Advanced course on strategic planning, analysis, and execution for senior leaders.', 'mentor', 'advanced', 180, true, 7, ARRAY['Develop strategic thinking skills', 'Conduct strategic analysis', 'Create strategic plans', 'Execute strategic initiatives'], ARRAY['Leadership experience', 'MBA or equivalent experience']),

('Work-Life Integration', 'Achieve sustainable success by integrating work and personal life effectively.', 'Practical strategies for managing multiple priorities while maintaining well-being.', 'finder', 'beginner', 45, true, 8, ARRAY['Understand work-life integration principles', 'Develop time management skills', 'Set healthy boundaries', 'Create sustainable routines'], ARRAY[]::text[])

ON CONFLICT (id) DO NOTHING;

-- Create trigger for updating updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for user_course_progress
CREATE TRIGGER update_user_course_progress_updated_at
    BEFORE UPDATE ON public.user_course_progress
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();