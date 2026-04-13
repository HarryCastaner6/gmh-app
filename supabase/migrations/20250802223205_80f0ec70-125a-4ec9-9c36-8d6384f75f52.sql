-- Create table for storing user interests and matching preferences
CREATE TABLE public.user_interests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  interests TEXT[] NOT NULL DEFAULT '{}',
  career_level TEXT,
  industry TEXT,
  goals TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_interests ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own interests" 
ON public.user_interests 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own interests" 
ON public.user_interests 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own interests" 
ON public.user_interests 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create table for swipe actions and matches
CREATE TABLE public.mentor_swipes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  mentor_id UUID NOT NULL,
  swipe_direction TEXT NOT NULL CHECK (swipe_direction IN ('left', 'right')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, mentor_id)
);

-- Enable RLS
ALTER TABLE public.mentor_swipes ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own swipes" 
ON public.mentor_swipes 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own swipes" 
ON public.mentor_swipes 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create matches view (mutual right swipes)
CREATE VIEW public.mentor_matches AS
SELECT DISTINCT
  s1.user_id AS finder_id,
  s1.mentor_id,
  LEAST(s1.created_at, s2.created_at) AS match_date
FROM public.mentor_swipes s1
JOIN public.mentor_swipes s2 ON s1.mentor_id = s2.user_id AND s1.user_id = s2.mentor_id
WHERE s1.swipe_direction = 'right' AND s2.swipe_direction = 'right';

-- Create trigger for updating timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_interests_updated_at
BEFORE UPDATE ON public.user_interests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();