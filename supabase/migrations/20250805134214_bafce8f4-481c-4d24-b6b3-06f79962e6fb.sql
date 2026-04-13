-- Add state field to profiles table for location tracking
ALTER TABLE public.profiles 
ADD COLUMN state text;