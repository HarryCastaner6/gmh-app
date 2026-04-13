-- Create affiliate applications table
CREATE TABLE public.affiliate_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  website TEXT,
  social_media TEXT,
  experience TEXT NOT NULL,
  audience_size TEXT NOT NULL,
  marketing_methods TEXT NOT NULL,
  expected_referrals TEXT,
  why_interested TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID,
  admin_notes TEXT
);

-- Enable Row Level Security
ALTER TABLE public.affiliate_applications ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can submit affiliate applications" 
ON public.affiliate_applications 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can view all affiliate applications" 
ON public.affiliate_applications 
FOR SELECT 
USING (is_admin());

CREATE POLICY "Admins can update affiliate applications" 
ON public.affiliate_applications 
FOR UPDATE 
USING (is_admin());

-- Create trigger for updated_at
CREATE TRIGGER update_affiliate_applications_updated_at
BEFORE UPDATE ON public.affiliate_applications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();