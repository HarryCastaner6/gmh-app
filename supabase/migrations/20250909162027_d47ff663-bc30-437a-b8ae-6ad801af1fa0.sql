-- Create academy courses table
CREATE TABLE public.academy_courses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT,
  course_type TEXT NOT NULL DEFAULT 'finder', -- 'finder' or 'mentor'
  difficulty_level TEXT NOT NULL DEFAULT 'beginner', -- 'beginner', 'intermediate', 'advanced'
  duration_minutes INTEGER DEFAULT 60,
  order_index INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  thumbnail_url TEXT,
  video_url TEXT,
  learning_objectives TEXT[],
  prerequisites TEXT[]
);

-- Create user progress table
CREATE TABLE public.user_course_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  course_id UUID NOT NULL REFERENCES public.academy_courses(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'not_started', -- 'not_started', 'in_progress', 'completed'
  progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  time_spent_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, course_id)
);

-- Create learning achievements table
CREATE TABLE public.learning_achievements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  achievement_type TEXT NOT NULL, -- 'course_completion', 'streak', 'milestone', 'skill_mastery'
  title TEXT NOT NULL,
  description TEXT,
  icon_url TEXT,
  points INTEGER DEFAULT 0,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  course_id UUID REFERENCES public.academy_courses(id),
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Create learning goals table
CREATE TABLE public.learning_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  target_date DATE,
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'completed', 'paused', 'abandoned'
  priority TEXT DEFAULT 'medium', -- 'low', 'medium', 'high'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  course_ids UUID[]
);

-- Create learning sessions table for tracking study time
CREATE TABLE public.learning_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  course_id UUID REFERENCES public.academy_courses(id),
  session_start TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  session_end TIMESTAMP WITH TIME ZONE,
  duration_minutes INTEGER,
  activity_type TEXT DEFAULT 'course_study', -- 'course_study', 'practice', 'assessment'
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.academy_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_course_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for academy_courses
CREATE POLICY "Published courses are viewable by everyone" 
ON public.academy_courses 
FOR SELECT 
USING (is_published = true);

CREATE POLICY "Admins can manage all courses" 
ON public.academy_courses 
FOR ALL 
USING (is_admin());

-- RLS Policies for user_course_progress
CREATE POLICY "Users can view their own progress" 
ON public.user_course_progress 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress" 
ON public.user_course_progress 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress" 
ON public.user_course_progress 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all progress" 
ON public.user_course_progress 
FOR SELECT 
USING (is_admin());

-- RLS Policies for learning_achievements
CREATE POLICY "Users can view their own achievements" 
ON public.learning_achievements 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can insert achievements" 
ON public.learning_achievements 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can manage all achievements" 
ON public.learning_achievements 
FOR ALL 
USING (is_admin());

-- RLS Policies for learning_goals
CREATE POLICY "Users can manage their own goals" 
ON public.learning_goals 
FOR ALL 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all goals" 
ON public.learning_goals 
FOR SELECT 
USING (is_admin());

-- RLS Policies for learning_sessions
CREATE POLICY "Users can manage their own sessions" 
ON public.learning_sessions 
FOR ALL 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all sessions" 
ON public.learning_sessions 
FOR SELECT 
USING (is_admin());

-- Create indexes for better performance
CREATE INDEX idx_user_course_progress_user_id ON public.user_course_progress(user_id);
CREATE INDEX idx_user_course_progress_course_id ON public.user_course_progress(course_id);
CREATE INDEX idx_learning_achievements_user_id ON public.learning_achievements(user_id);
CREATE INDEX idx_learning_goals_user_id ON public.learning_goals(user_id);
CREATE INDEX idx_learning_sessions_user_id ON public.learning_sessions(user_id);
CREATE INDEX idx_academy_courses_type ON public.academy_courses(course_type);

-- Create triggers for updated_at
CREATE TRIGGER update_academy_courses_updated_at
BEFORE UPDATE ON public.academy_courses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_course_progress_updated_at
BEFORE UPDATE ON public.user_course_progress
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_learning_goals_updated_at
BEFORE UPDATE ON public.learning_goals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();