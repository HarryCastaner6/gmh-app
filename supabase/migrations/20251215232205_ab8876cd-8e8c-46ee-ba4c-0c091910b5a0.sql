-- Add new mentor profile fields for ethical, human-centered design
-- These fields support the nervous-system aware mentor profile

-- Add new columns to mentor_verification_requests
ALTER TABLE public.mentor_verification_requests
ADD COLUMN IF NOT EXISTS intention_statement text,
ADD COLUMN IF NOT EXISTS working_agreement text[] DEFAULT '{"Confidential and respectful", "Within my role as a mentor", "You set the pace"}'::text[],
ADD COLUMN IF NOT EXISTS style_tags text[] DEFAULT '{}'::text[],
ADD COLUMN IF NOT EXISTS hold_space_text text,
ADD COLUMN IF NOT EXISTS fit_best_for text[] DEFAULT '{}'::text[],
ADD COLUMN IF NOT EXISTS fit_not_ideal_for text[] DEFAULT '{}'::text[],
ADD COLUMN IF NOT EXISTS first_session_expectations text[] DEFAULT '{}'::text[],
ADD COLUMN IF NOT EXISTS formats_available text[] DEFAULT '{"One-to-one sessions"}'::text[],
ADD COLUMN IF NOT EXISTS time_zone text,
ADD COLUMN IF NOT EXISTS response_time text DEFAULT '24 hours',
ADD COLUMN IF NOT EXISTS messaging_between_sessions boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS communication_window text DEFAULT 'Flexible',
ADD COLUMN IF NOT EXISTS mentored_count integer DEFAULT 0;

-- Add time_zone to profiles table for easier access
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS time_zone text,
ADD COLUMN IF NOT EXISTS response_time text DEFAULT '24 hours';

COMMENT ON COLUMN public.mentor_verification_requests.intention_statement IS 'Short "I help..." statement showing mentor intention';
COMMENT ON COLUMN public.mentor_verification_requests.working_agreement IS 'Bullet points establishing ethical boundaries';
COMMENT ON COLUMN public.mentor_verification_requests.style_tags IS 'Visual style tags like Calm and Grounded, Honest and Direct';
COMMENT ON COLUMN public.mentor_verification_requests.hold_space_text IS 'How I Hold This Space paragraph';
COMMENT ON COLUMN public.mentor_verification_requests.fit_best_for IS 'Best for you if... criteria';
COMMENT ON COLUMN public.mentor_verification_requests.fit_not_ideal_for IS 'Not ideal for you if... criteria';
COMMENT ON COLUMN public.mentor_verification_requests.first_session_expectations IS 'First session expectation bullet points';
COMMENT ON COLUMN public.mentor_verification_requests.formats_available IS 'Available mentoring formats';
COMMENT ON COLUMN public.mentor_verification_requests.time_zone IS 'Mentor time zone e.g. CET, EST';
COMMENT ON COLUMN public.mentor_verification_requests.response_time IS 'Typical response time e.g. Same day, 24 hours';
COMMENT ON COLUMN public.mentor_verification_requests.messaging_between_sessions IS 'Whether messaging between sessions is allowed';
COMMENT ON COLUMN public.mentor_verification_requests.communication_window IS 'Ideal communication window e.g. Morning, Afternoon';
COMMENT ON COLUMN public.mentor_verification_requests.mentored_count IS 'Approximate number of people mentored';