-- Add account activation fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN account_status text NOT NULL DEFAULT 'active',
ADD COLUMN activation_date timestamp with time zone DEFAULT NULL,
ADD COLUMN is_founding_member_presignup boolean DEFAULT false;

-- Create index for efficient querying
CREATE INDEX idx_profiles_account_status ON public.profiles(account_status);
CREATE INDEX idx_profiles_activation_date ON public.profiles(activation_date);

-- Update existing founding members to be active (retroactive)
UPDATE public.profiles 
SET account_status = 'active' 
WHERE is_founding_member = true;

-- Comment: This allows us to track pre-signup founding members who will be activated on Sept 16th