-- Add auto-scoring and portfolio fields to mentor_verification_requests
ALTER TABLE public.mentor_verification_requests 
ADD COLUMN IF NOT EXISTS application_score integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS auto_approved boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS portfolio_url text,
ADD COLUMN IF NOT EXISTS video_intro_url text,
ADD COLUMN IF NOT EXISTS linkedin_verified boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS score_breakdown jsonb DEFAULT '{}'::jsonb;

-- Create index for faster status queries
CREATE INDEX IF NOT EXISTS idx_mentor_verification_status ON public.mentor_verification_requests(status);
CREATE INDEX IF NOT EXISTS idx_mentor_verification_score ON public.mentor_verification_requests(application_score DESC);

-- Add comment explaining score breakdown
COMMENT ON COLUMN public.mentor_verification_requests.score_breakdown IS 'JSON with score factors: experience, bio_quality, linkedin, expertise_match, portfolio';
COMMENT ON COLUMN public.mentor_verification_requests.application_score IS 'Auto-calculated score 0-100, threshold of 75+ for auto-approval';