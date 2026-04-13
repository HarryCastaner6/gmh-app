-- Add AI review columns to mentor_verification_requests
ALTER TABLE public.mentor_verification_requests 
ADD COLUMN IF NOT EXISTS ai_review_completed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS ai_review_result JSONB,
ADD COLUMN IF NOT EXISTS requires_manual_review BOOLEAN DEFAULT false;

-- Create index for faster filtering
CREATE INDEX IF NOT EXISTS idx_mentor_verification_manual_review 
ON public.mentor_verification_requests(requires_manual_review) 
WHERE requires_manual_review = true;

-- Add comment for documentation
COMMENT ON COLUMN public.mentor_verification_requests.ai_review_result IS 'Stores AI review scores, reasoning, red flags, and positive indicators';
COMMENT ON COLUMN public.mentor_verification_requests.requires_manual_review IS 'True when AI flagged the application for human admin review';