-- Fix Lori's mentor verification status
UPDATE public.profiles 
SET mentor_verification_status = 'approved'
WHERE email = 'lori.falk@me.com';

-- Add sabbatical_mode column to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_on_sabbatical boolean DEFAULT false;

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS sabbatical_message text DEFAULT NULL;

-- Soft-delete test circles (from test accounts)
UPDATE public.circles
SET deleted_at = now(), deleted_by = guide_id, is_active = false
WHERE deleted_at IS NULL AND (
  -- QA test circle
  name ILIKE '%test%'
  OR name ILIKE '%QA%'
  OR name ILIKE '%Hook Fix%'
  OR guide_id IN (
    SELECT id FROM public.profiles 
    WHERE email LIKE '%test%' 
    OR email LIKE '%@example.com'
    OR email LIKE '%@test.com'
  )
)
-- Keep circles from omnimind.com and findyourmentor.com and legitimate mentors
AND guide_id NOT IN (
  SELECT id FROM public.profiles 
  WHERE email LIKE '%omnimind.com'
  OR email LIKE '%findyourmentor.com'
  OR email = 'lori.falk@me.com'
  OR email = 'lori@loridanielfalk.art'
  OR email = 'lori@head2hearthealing.com'
);