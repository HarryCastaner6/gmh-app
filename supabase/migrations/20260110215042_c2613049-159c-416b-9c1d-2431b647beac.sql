-- Add preferred_languages column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS preferred_languages text[] DEFAULT ARRAY['english']::text[];