-- Add field to track if user has configured their finder profile (shown once popup)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS has_configured_finder_profile boolean DEFAULT false;

-- Add comment for clarity
COMMENT ON COLUMN public.profiles.has_configured_finder_profile IS 'Tracks whether a user who came through mentor registration has made their finder profile choice (transfer or new)';