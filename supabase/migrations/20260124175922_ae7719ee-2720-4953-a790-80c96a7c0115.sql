-- Add has_website_access column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS has_website_access boolean DEFAULT false;

-- Update founding members to have website access automatically
UPDATE public.profiles 
SET has_website_access = true 
WHERE is_founding_member = true;