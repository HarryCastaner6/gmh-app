-- Add services column to mentor_verification_requests table
ALTER TABLE public.mentor_verification_requests
ADD COLUMN IF NOT EXISTS services jsonb DEFAULT '[]'::jsonb;

-- Add testimonials column as well for the mentor profile editor
ALTER TABLE public.mentor_verification_requests
ADD COLUMN IF NOT EXISTS testimonials jsonb DEFAULT '[]'::jsonb;

-- Add framework_pillars column for the signature framework section
ALTER TABLE public.mentor_verification_requests
ADD COLUMN IF NOT EXISTS framework_pillars jsonb DEFAULT '[]'::jsonb;

-- Add comment for documentation
COMMENT ON COLUMN public.mentor_verification_requests.services IS 'Array of services offered by the mentor: [{title: string, description: string}]';
COMMENT ON COLUMN public.mentor_verification_requests.testimonials IS 'Array of testimonials: [{name: string, role: string, photo: string, text: string, rating: number}]';
COMMENT ON COLUMN public.mentor_verification_requests.framework_pillars IS 'Array of framework pillars: [{title: string, description: string, image?: string}]';