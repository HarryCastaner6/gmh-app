-- Create sessions table for mentor-mentee meetings
CREATE TABLE public.mentorship_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mentor_id UUID NOT NULL,
  mentee_id UUID NOT NULL,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show')),
  session_type TEXT NOT NULL DEFAULT 'regular' CHECK (session_type IN ('regular', 'introduction', 'goal_setting', 'progress_review')),
  meeting_link TEXT,
  agenda TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.mentorship_sessions ENABLE ROW LEVEL SECURITY;

-- Create policies for sessions
CREATE POLICY "Users can view their own sessions" 
ON public.mentorship_sessions 
FOR SELECT 
USING (auth.uid() = mentor_id OR auth.uid() = mentee_id);

CREATE POLICY "Users can create sessions they participate in" 
ON public.mentorship_sessions 
FOR INSERT 
WITH CHECK (auth.uid() = mentor_id OR auth.uid() = mentee_id);

CREATE POLICY "Users can update their own sessions" 
ON public.mentorship_sessions 
FOR UPDATE 
USING (auth.uid() = mentor_id OR auth.uid() = mentee_id);

CREATE POLICY "Admins can manage all sessions" 
ON public.mentorship_sessions 
FOR ALL 
USING (is_admin());

-- Create session goals table
CREATE TABLE public.session_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  mentor_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL CHECK (category IN ('skill_development', 'career_advancement', 'personal_growth', 'project_completion', 'networking')),
  target_date DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused', 'cancelled')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  progress_percentage INTEGER NOT NULL DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  milestones JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.session_goals ENABLE ROW LEVEL SECURITY;

-- Create policies for goals
CREATE POLICY "Users can manage their own goals" 
ON public.session_goals 
FOR ALL 
USING (auth.uid() = user_id OR auth.uid() = mentor_id);

CREATE POLICY "Admins can view all goals" 
ON public.session_goals 
FOR SELECT 
USING (is_admin());

-- Create session feedback table
CREATE TABLE public.session_feedback (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.mentorship_sessions(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  feedback_text TEXT,
  feedback_categories JSONB DEFAULT '{}'::jsonb,
  would_recommend BOOLEAN,
  areas_of_improvement TEXT[],
  highlights TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.session_feedback ENABLE ROW LEVEL SECURITY;

-- Create policies for feedback
CREATE POLICY "Users can create feedback for their sessions" 
ON public.session_feedback 
FOR INSERT 
WITH CHECK (
  auth.uid() = reviewer_id AND 
  EXISTS (
    SELECT 1 FROM public.mentorship_sessions 
    WHERE id = session_id 
    AND (mentor_id = auth.uid() OR mentee_id = auth.uid())
  )
);

CREATE POLICY "Users can view feedback for their sessions" 
ON public.session_feedback 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.mentorship_sessions 
    WHERE id = session_id 
    AND (mentor_id = auth.uid() OR mentee_id = auth.uid())
  ) OR is_admin()
);

-- Create indexes for better performance
CREATE INDEX idx_mentorship_sessions_mentor_id ON public.mentorship_sessions(mentor_id);
CREATE INDEX idx_mentorship_sessions_mentee_id ON public.mentorship_sessions(mentee_id);
CREATE INDEX idx_mentorship_sessions_scheduled_at ON public.mentorship_sessions(scheduled_at);
CREATE INDEX idx_session_goals_user_id ON public.session_goals(user_id);
CREATE INDEX idx_session_goals_mentor_id ON public.session_goals(mentor_id);
CREATE INDEX idx_session_feedback_session_id ON public.session_feedback(session_id);

-- Add trigger for updating timestamps
CREATE TRIGGER update_mentorship_sessions_updated_at
BEFORE UPDATE ON public.mentorship_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_session_goals_updated_at
BEFORE UPDATE ON public.session_goals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();