-- Create guide applications table to track requests to become a Circle Guide
CREATE TABLE public.guide_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Profile/Verification Info (Step 1)
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  linkedin_url TEXT,
  bio TEXT NOT NULL,
  expertise_areas TEXT[] NOT NULL DEFAULT '{}',
  years_of_experience TEXT,
  why_become_guide TEXT NOT NULL,
  
  -- Circle Proposal Info (Step 2)
  proposed_circle_name TEXT NOT NULL,
  proposed_topic TEXT NOT NULL,
  proposed_description TEXT NOT NULL,
  proposed_price_cents INTEGER NOT NULL DEFAULT 9900,
  proposed_max_members INTEGER NOT NULL DEFAULT 30,
  target_audience TEXT,
  unique_value_proposition TEXT,
  
  -- SmartTags for matching
  proposed_tags TEXT[] DEFAULT '{}',
  
  -- Application Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'needs_info')),
  admin_notes TEXT,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  
  -- Resulting circle if approved
  created_circle_id UUID REFERENCES public.circles(id),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.guide_applications ENABLE ROW LEVEL SECURITY;

-- Users can view their own applications
CREATE POLICY "Users can view own guide applications"
ON public.guide_applications
FOR SELECT
USING (auth.uid() = user_id);

-- Users can create their own applications
CREATE POLICY "Users can create guide applications"
ON public.guide_applications
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own pending applications
CREATE POLICY "Users can update own pending applications"
ON public.guide_applications
FOR UPDATE
USING (auth.uid() = user_id AND status = 'pending');

-- Admins can view all applications
CREATE POLICY "Admins can view all guide applications"
ON public.guide_applications
FOR SELECT
USING (public.is_admin(auth.uid()));

-- Admins can update any application
CREATE POLICY "Admins can update guide applications"
ON public.guide_applications
FOR UPDATE
USING (public.is_admin(auth.uid()));

-- Create updated_at trigger
CREATE TRIGGER update_guide_applications_updated_at
BEFORE UPDATE ON public.guide_applications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for faster lookups
CREATE INDEX idx_guide_applications_user_id ON public.guide_applications(user_id);
CREATE INDEX idx_guide_applications_status ON public.guide_applications(status);