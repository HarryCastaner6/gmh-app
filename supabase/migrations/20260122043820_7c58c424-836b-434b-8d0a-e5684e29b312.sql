-- Add World Improvement Points tracking to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS world_improvement_points INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS points_last_updated_at TIMESTAMP WITH TIME ZONE DEFAULT now();

-- Create a table to track point-earning activities
CREATE TABLE IF NOT EXISTS public.user_point_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  points_earned INTEGER NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_user_point_activities_user_id ON public.user_point_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_user_point_activities_created_at ON public.user_point_activities(created_at DESC);

-- Enable RLS
ALTER TABLE public.user_point_activities ENABLE ROW LEVEL SECURITY;

-- Users can view their own activities
CREATE POLICY "Users can view their own point activities"
ON public.user_point_activities
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own activities (system-triggered)
CREATE POLICY "Users can create their own point activities"
ON public.user_point_activities
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Admins can view all activities
CREATE POLICY "Admins can view all point activities"
ON public.user_point_activities
FOR SELECT
USING (public.is_admin());

-- Function to award points to a user
CREATE OR REPLACE FUNCTION public.award_world_improvement_points(
  p_user_id UUID,
  p_points INTEGER,
  p_activity_type TEXT,
  p_description TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  new_total INTEGER;
BEGIN
  -- Insert activity record
  INSERT INTO public.user_point_activities (user_id, activity_type, points_earned, description, metadata)
  VALUES (p_user_id, p_activity_type, p_points, p_description, p_metadata);
  
  -- Update user's total points
  UPDATE public.profiles
  SET 
    world_improvement_points = COALESCE(world_improvement_points, 0) + p_points,
    points_last_updated_at = now()
  WHERE id = p_user_id
  RETURNING world_improvement_points INTO new_total;
  
  RETURN new_total;
END;
$$;

-- Function to get global world improvement stats
CREATE OR REPLACE FUNCTION public.get_global_improvement_stats()
RETURNS TABLE(
  total_points BIGINT,
  total_contributors BIGINT,
  points_today BIGINT,
  top_activity_type TEXT
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(SUM(p.world_improvement_points), 0)::BIGINT as total_points,
    COUNT(DISTINCT p.id) FILTER (WHERE p.world_improvement_points > 0)::BIGINT as total_contributors,
    COALESCE(SUM(a.points_earned) FILTER (WHERE a.created_at >= CURRENT_DATE), 0)::BIGINT as points_today,
    (SELECT activity_type FROM public.user_point_activities 
     GROUP BY activity_type ORDER BY SUM(points_earned) DESC LIMIT 1) as top_activity_type
  FROM public.profiles p
  LEFT JOIN public.user_point_activities a ON p.id = a.user_id;
END;
$$;