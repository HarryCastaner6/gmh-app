-- Create mentor verification requests table
CREATE TABLE public.mentor_verification_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  linkedin_url TEXT,
  company TEXT,
  job_title TEXT,
  years_of_experience INTEGER,
  expertise_areas TEXT[],
  bio TEXT NOT NULL,
  why_mentor TEXT NOT NULL,
  availability TEXT,
  mentorship_approach TEXT,
  certifications TEXT,
  achievements TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'pending',
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID,
  admin_notes TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.mentor_verification_requests ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can insert their own verification requests" 
ON public.mentor_verification_requests 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own verification requests" 
ON public.mentor_verification_requests 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own pending requests" 
ON public.mentor_verification_requests 
FOR UPDATE 
USING (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Admins can view all verification requests" 
ON public.mentor_verification_requests 
FOR SELECT 
USING (is_admin());

CREATE POLICY "Admins can update verification requests" 
ON public.mentor_verification_requests 
FOR UPDATE 
USING (is_admin());

-- Add verification status to profiles table
ALTER TABLE public.profiles 
ADD COLUMN mentor_verification_status TEXT DEFAULT 'unverified',
ADD COLUMN verified_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN mentor_rating DECIMAL(3,2) DEFAULT 0.0,
ADD COLUMN total_mentees INTEGER DEFAULT 0;

-- Create trigger for updated_at
CREATE TRIGGER update_mentor_verification_requests_updated_at
BEFORE UPDATE ON public.mentor_verification_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for better performance
CREATE INDEX idx_mentor_verification_status ON public.mentor_verification_requests(status);
CREATE INDEX idx_mentor_verification_user_id ON public.mentor_verification_requests(user_id);