-- Add missing banner_image column to mentor_verification_requests table
ALTER TABLE public.mentor_verification_requests
ADD COLUMN IF NOT EXISTS banner_image text;