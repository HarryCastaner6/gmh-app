-- Create user_interests table for comprehensive signup
CREATE TABLE public.user_interests (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  industry text,
  career_level text,
  years_of_experience integer DEFAULT 0,
  goals text,
  interests text[] DEFAULT '{}',
  preferences jsonb DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.user_interests ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can manage their own interests" 
ON public.user_interests 
FOR ALL 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all user interests" 
ON public.user_interests 
FOR SELECT 
USING (is_admin());

-- Add missing columns to profiles table that are used in ComprehensiveSignup
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS job_title text,
ADD COLUMN IF NOT EXISTS company text,
ADD COLUMN IF NOT EXISTS linkedin_url text,
ADD COLUMN IF NOT EXISTS is_founding_member boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS interested_in_founding_membership boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS mentor_verification_status text DEFAULT 'pending';

-- Create trigger for updating timestamps
CREATE TRIGGER update_user_interests_updated_at
BEFORE UPDATE ON public.user_interests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();