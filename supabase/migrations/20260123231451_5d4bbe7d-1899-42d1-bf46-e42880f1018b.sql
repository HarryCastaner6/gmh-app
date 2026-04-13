-- Add has_logged_in_before field to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS has_logged_in_before BOOLEAN DEFAULT FALSE;

-- Update existing users to have logged in before (they're existing users)
UPDATE public.profiles SET has_logged_in_before = TRUE WHERE has_logged_in_before IS NULL OR has_logged_in_before = FALSE;