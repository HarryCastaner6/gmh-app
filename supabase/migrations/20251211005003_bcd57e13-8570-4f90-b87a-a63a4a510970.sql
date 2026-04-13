-- Add has_completed_onboarding field to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS has_completed_onboarding boolean DEFAULT false;

-- Update existing users to have completed onboarding (they're not new)
UPDATE public.profiles 
SET has_completed_onboarding = true 
WHERE has_completed_onboarding IS NULL OR has_completed_onboarding = false;