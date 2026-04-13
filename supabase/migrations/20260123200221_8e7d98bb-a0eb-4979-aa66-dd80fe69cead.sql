-- Add identity_verified column to profiles for optional identity verification badge
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS identity_verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS identity_verified_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS identity_verification_method TEXT;

-- Add comment explaining the column
COMMENT ON COLUMN public.profiles.identity_verified IS 'Whether the user has completed optional identity verification (selfie/video/document)';
COMMENT ON COLUMN public.profiles.identity_verification_method IS 'Method used: selfie, video, or document';