-- Add missing columns to profiles table that are used in ComprehensiveSignup
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS job_title text,
ADD COLUMN IF NOT EXISTS company text,
ADD COLUMN IF NOT EXISTS linkedin_url text,
ADD COLUMN IF NOT EXISTS is_founding_member boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS interested_in_founding_membership boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS mentor_verification_status text DEFAULT 'pending';