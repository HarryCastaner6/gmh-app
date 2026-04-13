-- Add PAP affiliate fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS pap_affiliate_id TEXT,
ADD COLUMN IF NOT EXISTS pap_refid TEXT,
ADD COLUMN IF NOT EXISTS is_pap_affiliate BOOLEAN DEFAULT false;

-- Create index for PAP affiliate lookups
CREATE INDEX IF NOT EXISTS idx_profiles_pap_affiliate_id ON public.profiles(pap_affiliate_id);
CREATE INDEX IF NOT EXISTS idx_profiles_pap_refid ON public.profiles(pap_refid);

-- Update existing users to be PAP affiliates (for migration)
UPDATE public.profiles 
SET is_pap_affiliate = true, 
    pap_affiliate_id = email, 
    pap_refid = email 
WHERE email IS NOT NULL AND is_pap_affiliate IS NULL OR is_pap_affiliate = false;