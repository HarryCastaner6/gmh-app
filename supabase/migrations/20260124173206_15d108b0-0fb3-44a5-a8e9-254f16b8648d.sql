-- Fix existing profiles that have 'verified' instead of 'approved' status
UPDATE profiles 
SET mentor_verification_status = 'approved' 
WHERE mentor_verification_status = 'verified';