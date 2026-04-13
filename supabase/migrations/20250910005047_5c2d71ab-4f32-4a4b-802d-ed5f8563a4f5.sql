-- Add availability status to profiles table for mentors
ALTER TABLE public.profiles 
ADD COLUMN availability_status TEXT DEFAULT 'available' CHECK (availability_status IN ('available', 'unavailable', 'limited'));

-- Add a comment to explain the field
COMMENT ON COLUMN public.profiles.availability_status IS 'Mentor availability status - available, unavailable, or limited';