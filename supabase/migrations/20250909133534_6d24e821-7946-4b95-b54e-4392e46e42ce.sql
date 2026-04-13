-- Create affiliate_payout_requests table for tracking payout requests
CREATE TABLE public.affiliate_payout_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_user_id UUID NOT NULL,
  amount_cents INTEGER NOT NULL,
  payout_method TEXT NOT NULL CHECK (payout_method IN ('paypal', 'bank', 'check')),
  payout_details JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'rejected')),
  admin_notes TEXT,
  requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  processed_at TIMESTAMP WITH TIME ZONE,
  processed_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.affiliate_payout_requests ENABLE ROW LEVEL SECURITY;

-- Create policies for affiliate payout requests
CREATE POLICY "Users can create their own payout requests" 
ON public.affiliate_payout_requests 
FOR INSERT 
WITH CHECK (auth.uid() = affiliate_user_id);

CREATE POLICY "Users can view their own payout requests" 
ON public.affiliate_payout_requests 
FOR SELECT 
USING (auth.uid() = affiliate_user_id);

CREATE POLICY "Admins can view all payout requests" 
ON public.affiliate_payout_requests 
FOR SELECT 
USING (is_admin());

CREATE POLICY "Admins can update payout requests" 
ON public.affiliate_payout_requests 
FOR UPDATE 
USING (is_admin());

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_affiliate_payout_requests_updated_at
BEFORE UPDATE ON public.affiliate_payout_requests
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();