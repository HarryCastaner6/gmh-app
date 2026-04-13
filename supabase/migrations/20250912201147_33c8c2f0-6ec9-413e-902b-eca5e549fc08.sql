-- Create alpha launch management tables
CREATE TABLE public.alpha_approvals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  approval_type TEXT NOT NULL DEFAULT 'founding_member',
  status TEXT NOT NULL DEFAULT 'pending',
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID,
  rsvp_id UUID,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create waitlist management table
CREATE TABLE public.alpha_waitlist (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  interest_level TEXT NOT NULL DEFAULT 'high',
  source TEXT DEFAULT 'website',
  utm_data JSONB,
  priority_score INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'waiting',
  contacted_at TIMESTAMP WITH TIME ZONE,
  converted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create email campaigns table for tracking different email types
CREATE TABLE public.email_campaigns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- 'promotional', 'legal', 'transactional'
  subject TEXT NOT NULL,
  template_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  sent_count INTEGER DEFAULT 0,
  open_count INTEGER DEFAULT 0,
  click_count INTEGER DEFAULT 0,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create email logs table
CREATE TABLE public.email_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  recipient_email TEXT NOT NULL,
  campaign_id UUID REFERENCES public.email_campaigns(id),
  email_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'sent',
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  opened_at TIMESTAMP WITH TIME ZONE,
  clicked_at TIMESTAMP WITH TIME ZONE,
  bounced_at TIMESTAMP WITH TIME ZONE,
  error_message TEXT,
  resend_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.alpha_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alpha_waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for alpha_approvals
CREATE POLICY "Admins can manage alpha approvals" 
ON public.alpha_approvals 
FOR ALL 
USING (is_admin());

CREATE POLICY "Users can view their own approval status" 
ON public.alpha_approvals 
FOR SELECT 
USING (email = auth.jwt() ->> 'email');

-- Create policies for alpha_waitlist
CREATE POLICY "Anyone can join waitlist" 
ON public.alpha_waitlist 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can manage waitlist" 
ON public.alpha_waitlist 
FOR ALL 
USING (is_admin());

-- Create policies for email campaigns
CREATE POLICY "Admins can manage email campaigns" 
ON public.email_campaigns 
FOR ALL 
USING (is_admin());

-- Create policies for email logs
CREATE POLICY "Admins can view email logs" 
ON public.email_logs 
FOR SELECT 
USING (is_admin());

CREATE POLICY "System can insert email logs" 
ON public.email_logs 
FOR INSERT 
WITH CHECK (true);

-- Create triggers for updated_at
CREATE TRIGGER update_alpha_approvals_updated_at
BEFORE UPDATE ON public.alpha_approvals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_alpha_waitlist_updated_at
BEFORE UPDATE ON public.alpha_waitlist
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_email_campaigns_updated_at
BEFORE UPDATE ON public.email_campaigns
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to check alpha approval
CREATE OR REPLACE FUNCTION public.is_alpha_approved(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.alpha_approvals 
    WHERE email = user_email 
      AND status = 'approved'
  );
$$;

-- Create function to move waitlist to approval
CREATE OR REPLACE FUNCTION public.approve_from_waitlist(waitlist_email text, approver_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  approval_id uuid;
  waitlist_record RECORD;
BEGIN
  -- Get waitlist record
  SELECT * INTO waitlist_record 
  FROM public.alpha_waitlist 
  WHERE email = waitlist_email AND status = 'waiting';
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Email not found in waitlist or already processed';
  END IF;
  
  -- Create approval record
  INSERT INTO public.alpha_approvals (
    email, 
    full_name, 
    status, 
    approved_at, 
    approved_by,
    notes
  ) VALUES (
    waitlist_record.email,
    waitlist_record.full_name,
    'approved',
    now(),
    approver_id,
    'Approved from waitlist'
  ) RETURNING id INTO approval_id;
  
  -- Update waitlist status
  UPDATE public.alpha_waitlist 
  SET status = 'approved', converted_at = now()
  WHERE email = waitlist_email;
  
  RETURN approval_id;
END;
$$;