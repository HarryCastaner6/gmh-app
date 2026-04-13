-- Add missing social link columns to mentor_verification_requests table
ALTER TABLE public.mentor_verification_requests
ADD COLUMN IF NOT EXISTS facebook_url text,
ADD COLUMN IF NOT EXISTS instagram_url text,
ADD COLUMN IF NOT EXISTS youtube_url text,
ADD COLUMN IF NOT EXISTS who_i_work_with text,
ADD COLUMN IF NOT EXISTS framework_title text,
ADD COLUMN IF NOT EXISTS framework_description text;