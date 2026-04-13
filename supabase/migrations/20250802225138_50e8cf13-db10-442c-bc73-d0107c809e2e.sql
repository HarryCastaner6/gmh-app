-- Drop the existing mentor_matches view
DROP VIEW IF EXISTS public.mentor_matches;

-- Create mentor_matches as a proper table
CREATE TABLE public.mentor_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  finder_id uuid NOT NULL,
  mentor_id uuid NOT NULL,
  match_date timestamp with time zone NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'active',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(finder_id, mentor_id)
);

-- Enable RLS
ALTER TABLE public.mentor_matches ENABLE ROW LEVEL SECURITY;

-- Create policies for mentor_matches
CREATE POLICY "Users can view their own matches" 
ON public.mentor_matches 
FOR SELECT 
USING (
  auth.uid() = finder_id OR auth.uid() = mentor_id
);

CREATE POLICY "Admins can view all matches" 
ON public.mentor_matches 
FOR SELECT 
USING (public.is_admin());

-- Only authenticated users can insert matches (for the matching system)
CREATE POLICY "Authenticated users can create matches" 
ON public.mentor_matches 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND (auth.uid() = finder_id OR auth.uid() = mentor_id));

-- Create function to automatically create matches when mutual swipes occur
CREATE OR REPLACE FUNCTION public.handle_mutual_swipe()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Check if there's a mutual swipe (both users swiped right on each other)
  IF NEW.swipe_direction = 'right' THEN
    -- Look for the reverse swipe
    IF EXISTS (
      SELECT 1 FROM mentor_swipes 
      WHERE user_id = NEW.mentor_id 
        AND mentor_id = NEW.user_id 
        AND swipe_direction = 'right'
    ) THEN
      -- Create a match if it doesn't already exist
      INSERT INTO mentor_matches (finder_id, mentor_id, match_date)
      VALUES (NEW.user_id, NEW.mentor_id, GREATEST(NEW.created_at, 
        (SELECT created_at FROM mentor_swipes 
         WHERE user_id = NEW.mentor_id 
           AND mentor_id = NEW.user_id 
           AND swipe_direction = 'right')))
      ON CONFLICT (finder_id, mentor_id) DO NOTHING;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to handle mutual swipes
CREATE TRIGGER on_mentor_swipe_created
  AFTER INSERT ON mentor_swipes
  FOR EACH ROW
  EXECUTE FUNCTION handle_mutual_swipe();

-- Add updated_at trigger
CREATE TRIGGER update_mentor_matches_updated_at
  BEFORE UPDATE ON mentor_matches
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();