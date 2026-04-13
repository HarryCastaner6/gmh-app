-- Enhanced Matching Algorithm Database Schema
-- This creates tables for personality, communication styles, learning modalities, and match scoring

-- Create enums for standardized values
CREATE TYPE personality_type AS ENUM ('extraversion', 'agreeableness', 'conscientiousness', 'neuroticism', 'openness');
CREATE TYPE communication_style AS ENUM ('direct', 'collaborative', 'supportive', 'analytical', 'expressive');
CREATE TYPE learning_modality AS ENUM ('visual', 'auditory', 'kinesthetic', 'reading_writing');
CREATE TYPE match_algorithm_version AS ENUM ('v1_basic', 'v2_enhanced', 'v3_experimental');

-- User Personality Assessments
CREATE TABLE public.user_personality_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  personality_type personality_type NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 1 AND score <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Communication Styles
CREATE TABLE public.user_communication_styles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  primary_style communication_style NOT NULL,
  secondary_style communication_style,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Learning Modalities
CREATE TABLE public.user_learning_modalities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  modality learning_modality NOT NULL,
  preference_strength INTEGER NOT NULL CHECK (preference_strength >= 1 AND preference_strength <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Soft Skills
CREATE TABLE public.user_soft_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  proficiency_level INTEGER NOT NULL CHECK (proficiency_level >= 1 AND proficiency_level <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- DEI Preferences
CREATE TABLE public.user_dei_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prefer_diverse_mentors BOOLEAN DEFAULT FALSE,
  preferred_mentor_backgrounds TEXT[],
  cultural_considerations TEXT,
  accessibility_needs TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Availability Preferences
CREATE TABLE public.user_availability_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  timezone TEXT NOT NULL,
  preferred_days TEXT[] NOT NULL, -- ['monday', 'tuesday', etc.]
  preferred_times TEXT[] NOT NULL, -- ['morning', 'afternoon', 'evening']
  session_frequency TEXT NOT NULL, -- 'weekly', 'bi-weekly', 'monthly'
  session_duration INTEGER NOT NULL DEFAULT 60, -- minutes
  flexibility_level INTEGER NOT NULL CHECK (flexibility_level >= 1 AND flexibility_level <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Match Scores and Algorithm Tracking
CREATE TABLE public.mentor_match_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mentor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  overall_score DECIMAL(5,2) NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
  personality_score DECIMAL(5,2) DEFAULT 0,
  communication_score DECIMAL(5,2) DEFAULT 0,
  learning_score DECIMAL(5,2) DEFAULT 0,
  expertise_score DECIMAL(5,2) DEFAULT 0,
  availability_score DECIMAL(5,2) DEFAULT 0,
  dei_score DECIMAL(5,2) DEFAULT 0,
  soft_skills_score DECIMAL(5,2) DEFAULT 0,
  algorithm_version match_algorithm_version NOT NULL DEFAULT 'v2_enhanced',
  score_factors JSONB, -- Detailed breakdown of scoring factors
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, mentor_id, algorithm_version)
);

-- Match Algorithm Configurations for A/B Testing
CREATE TABLE public.match_algorithm_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version match_algorithm_version NOT NULL UNIQUE,
  config_name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT FALSE,
  personality_weight DECIMAL(3,2) DEFAULT 0.20,
  communication_weight DECIMAL(3,2) DEFAULT 0.15,
  learning_weight DECIMAL(3,2) DEFAULT 0.15,
  expertise_weight DECIMAL(3,2) DEFAULT 0.25,
  availability_weight DECIMAL(3,2) DEFAULT 0.15,
  dei_weight DECIMAL(3,2) DEFAULT 0.05,
  soft_skills_weight DECIMAL(3,2) DEFAULT 0.05,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Match Feedback for Algorithm Improvement
CREATE TABLE public.match_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mentor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  match_score_id UUID REFERENCES public.mentor_match_scores(id) ON DELETE SET NULL,
  feedback_type TEXT NOT NULL, -- 'swipe', 'session_completed', 'relationship_ended'
  feedback_value INTEGER NOT NULL, -- 1-5 rating or binary 0/1 for swipes
  feedback_text TEXT,
  session_count INTEGER DEFAULT 0,
  relationship_duration_days INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE public.user_personality_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_communication_styles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_learning_modalities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_soft_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_dei_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_availability_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentor_match_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_algorithm_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_feedback ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user-specific data
CREATE POLICY "Users can manage their own personality assessments" 
ON public.user_personality_assessments 
FOR ALL 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own communication styles" 
ON public.user_communication_styles 
FOR ALL 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own learning modalities" 
ON public.user_learning_modalities 
FOR ALL 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own soft skills" 
ON public.user_soft_skills 
FOR ALL 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own DEI preferences" 
ON public.user_dei_preferences 
FOR ALL 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own availability preferences" 
ON public.user_availability_preferences 
FOR ALL 
USING (auth.uid() = user_id);

CREATE POLICY "Users can view their match scores" 
ON public.mentor_match_scores 
FOR SELECT 
USING (auth.uid() = user_id OR auth.uid() = mentor_id);

CREATE POLICY "System can insert/update match scores" 
ON public.mentor_match_scores 
FOR ALL 
USING (true);

CREATE POLICY "Everyone can view active algorithm configs" 
ON public.match_algorithm_configs 
FOR SELECT 
USING (is_active = true OR EXISTS (
  SELECT 1 FROM public.profiles 
  WHERE id = auth.uid() AND is_admin = true
));

CREATE POLICY "Admins can manage algorithm configs" 
ON public.match_algorithm_configs 
FOR ALL 
USING (is_admin());

CREATE POLICY "Users can create their match feedback" 
ON public.match_feedback 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their match feedback" 
ON public.match_feedback 
FOR SELECT 
USING (auth.uid() = user_id OR auth.uid() = mentor_id);

CREATE POLICY "Admins can view all match feedback" 
ON public.match_feedback 
FOR SELECT 
USING (is_admin());

-- Insert default algorithm configurations
INSERT INTO public.match_algorithm_configs (
  version, config_name, is_active, 
  personality_weight, communication_weight, learning_weight, 
  expertise_weight, availability_weight, dei_weight, soft_skills_weight,
  description
) VALUES 
(
  'v1_basic', 'Basic Algorithm', false,
  0.0, 0.0, 0.0, 0.70, 0.30, 0.0, 0.0,
  'Original algorithm focusing on expertise and availability only'
),
(
  'v2_enhanced', 'Enhanced Multi-Factor Algorithm', true,
  0.20, 0.15, 0.15, 0.25, 0.15, 0.05, 0.05,
  'Enhanced algorithm incorporating personality, communication, and learning factors'
),
(
  'v3_experimental', 'Experimental Algorithm', false,
  0.25, 0.20, 0.20, 0.20, 0.10, 0.03, 0.02,
  'Experimental version with higher emphasis on personality and communication compatibility'
);

-- Create indexes for performance
CREATE INDEX idx_personality_assessments_user_id ON public.user_personality_assessments(user_id);
CREATE INDEX idx_communication_styles_user_id ON public.user_communication_styles(user_id);
CREATE INDEX idx_learning_modalities_user_id ON public.user_learning_modalities(user_id);
CREATE INDEX idx_soft_skills_user_id ON public.user_soft_skills(user_id);
CREATE INDEX idx_dei_preferences_user_id ON public.user_dei_preferences(user_id);
CREATE INDEX idx_availability_preferences_user_id ON public.user_availability_preferences(user_id);
CREATE INDEX idx_match_scores_user_mentor ON public.mentor_match_scores(user_id, mentor_id);
CREATE INDEX idx_match_scores_algorithm_version ON public.mentor_match_scores(algorithm_version);
CREATE INDEX idx_match_feedback_user_mentor ON public.match_feedback(user_id, mentor_id);

-- Create trigger for updated_at timestamps
CREATE TRIGGER update_personality_assessments_updated_at 
BEFORE UPDATE ON public.user_personality_assessments 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_communication_styles_updated_at 
BEFORE UPDATE ON public.user_communication_styles 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_learning_modalities_updated_at 
BEFORE UPDATE ON public.user_learning_modalities 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_soft_skills_updated_at 
BEFORE UPDATE ON public.user_soft_skills 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_dei_preferences_updated_at 
BEFORE UPDATE ON public.user_dei_preferences 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_availability_preferences_updated_at 
BEFORE UPDATE ON public.user_availability_preferences 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_match_scores_updated_at 
BEFORE UPDATE ON public.mentor_match_scores 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_algorithm_configs_updated_at 
BEFORE UPDATE ON public.match_algorithm_configs 
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();