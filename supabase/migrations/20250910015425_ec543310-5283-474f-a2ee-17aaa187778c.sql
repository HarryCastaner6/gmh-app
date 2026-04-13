-- Create RLS policies for user_course_progress
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'user_course_progress' AND policyname = 'Users can view their own course progress'
    ) THEN
        CREATE POLICY "Users can view their own course progress" 
        ON public.user_course_progress 
        FOR SELECT 
        USING (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'user_course_progress' AND policyname = 'Users can insert their own course progress'
    ) THEN
        CREATE POLICY "Users can insert their own course progress" 
        ON public.user_course_progress 
        FOR INSERT 
        WITH CHECK (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'user_course_progress' AND policyname = 'Users can update their own course progress'
    ) THEN
        CREATE POLICY "Users can update their own course progress" 
        ON public.user_course_progress 
        FOR UPDATE 
        USING (auth.uid() = user_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'user_course_progress' AND policyname = 'Admins can manage all course progress'
    ) THEN
        CREATE POLICY "Admins can manage all course progress" 
        ON public.user_course_progress 
        FOR ALL 
        USING (is_admin());
    END IF;
END $$;

-- Add sample Academy courses (only if they don't exist)
INSERT INTO public.academy_courses (id, title, description, content, course_type, difficulty_level, duration_minutes, is_published, order_index, learning_objectives, prerequisites) VALUES
(gen_random_uuid(), 'Leadership Fundamentals', 'Master the core principles of effective leadership in modern organizations.', 'A comprehensive course covering leadership styles, communication, decision-making, and team management.', 'mentor', 'beginner', 120, true, 1, ARRAY['Understand different leadership styles', 'Develop effective communication skills', 'Learn to make strategic decisions', 'Build high-performing teams'], ARRAY[]::text[]),
(gen_random_uuid(), 'Career Transition Mastery', 'Navigate career changes with confidence and strategic planning.', 'Learn proven strategies for successful career transitions, from preparation to execution.', 'finder', 'intermediate', 90, true, 2, ARRAY['Identify career transition opportunities', 'Develop transition strategies', 'Build professional networks', 'Master interview techniques'], ARRAY['Basic understanding of career planning']),
(gen_random_uuid(), 'Executive Presence & Communication', 'Develop the executive presence that commands respect and drives results.', 'Advanced communication techniques for senior leaders and aspiring executives.', 'mentor', 'advanced', 150, true, 3, ARRAY['Build executive presence', 'Master persuasive communication', 'Handle difficult conversations', 'Lead organizational change'], ARRAY['Leadership experience', '5+ years management experience']),
(gen_random_uuid(), 'Personal Branding for Professionals', 'Create a powerful personal brand that opens doors and creates opportunities.', 'Strategic approach to building and maintaining your professional brand across all channels.', 'finder', 'beginner', 75, true, 4, ARRAY['Define your unique value proposition', 'Create consistent brand messaging', 'Leverage social media effectively', 'Build thought leadership'], ARRAY[]::text[]),
(gen_random_uuid(), 'Mentoring Excellence', 'Become an exceptional mentor who transforms lives and careers.', 'Comprehensive training on effective mentoring techniques and relationship building.', 'mentor', 'intermediate', 105, true, 5, ARRAY['Understand mentoring best practices', 'Develop coaching skills', 'Set effective goals', 'Build lasting mentor relationships'], ARRAY['Previous mentoring experience helpful']),
(gen_random_uuid(), 'Interview Mastery Workshop', 'Master the art of interviewing to land your dream job.', 'Advanced interview techniques, salary negotiation, and follow-up strategies.', 'finder', 'intermediate', 60, true, 6, ARRAY['Prepare compelling interview answers', 'Handle difficult questions', 'Negotiate salary effectively', 'Build rapport with interviewers'], ARRAY['Resume writing basics']),
(gen_random_uuid(), 'Strategic Thinking for Leaders', 'Develop strategic thinking capabilities to drive organizational success.', 'Advanced course on strategic planning, analysis, and execution for senior leaders.', 'mentor', 'advanced', 180, true, 7, ARRAY['Develop strategic thinking skills', 'Conduct strategic analysis', 'Create strategic plans', 'Execute strategic initiatives'], ARRAY['Leadership experience', 'MBA or equivalent experience']),
(gen_random_uuid(), 'Work-Life Integration', 'Achieve sustainable success by integrating work and personal life effectively.', 'Practical strategies for managing multiple priorities while maintaining well-being.', 'finder', 'beginner', 45, true, 8, ARRAY['Understand work-life integration principles', 'Develop time management skills', 'Set healthy boundaries', 'Create sustainable routines'], ARRAY[]::text[])
ON CONFLICT (title) DO NOTHING;