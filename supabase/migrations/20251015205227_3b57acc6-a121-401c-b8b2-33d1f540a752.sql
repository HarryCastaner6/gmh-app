-- Add Stripe session tracking and interested services to memberships
ALTER TABLE public.memberships 
ADD COLUMN IF NOT EXISTS stripe_session_id TEXT,
ADD COLUMN IF NOT EXISTS interested_services TEXT[];

-- Add manual override capabilities to payout requests
ALTER TABLE public.affiliate_payout_requests
ADD COLUMN IF NOT EXISTS admin_notes TEXT,
ADD COLUMN IF NOT EXISTS manually_approved_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS manually_approved_at TIMESTAMP WITH TIME ZONE;

-- Create duplicate member detection view (simplified without similarity function)
CREATE OR REPLACE VIEW public.potential_duplicate_members AS
SELECT 
  p1.id AS user_id_1,
  p1.email AS email_1,
  p1.full_name AS name_1,
  p2.id AS user_id_2,
  p2.email AS email_2,
  p2.full_name AS name_2,
  'Same name, different email' AS match_reason
FROM public.profiles p1
JOIN public.profiles p2 ON p1.id < p2.id
WHERE LOWER(TRIM(p1.full_name)) = LOWER(TRIM(p2.full_name))
  AND p1.email != p2.email
  AND p1.is_founding_member = true
  AND p2.is_founding_member = true
  AND p1.full_name IS NOT NULL
  AND p2.full_name IS NOT NULL;

-- Create commission breakdown view for daily/weekly tracking
CREATE OR REPLACE VIEW public.affiliate_commission_breakdown AS
SELECT 
  ac.affiliate_user_id,
  p.email,
  p.full_name,
  DATE(ac.created_at) as commission_date,
  DATE_TRUNC('week', ac.created_at) as week_start,
  DATE_TRUNC('month', ac.created_at) as month_start,
  COUNT(*) as commission_count,
  SUM(ac.commission_amount_cents) as total_cents,
  ac.status
FROM public.affiliate_commissions ac
JOIN public.profiles p ON ac.affiliate_user_id = p.id
GROUP BY 
  ac.affiliate_user_id, 
  p.email, 
  p.full_name, 
  DATE(ac.created_at),
  DATE_TRUNC('week', ac.created_at),
  DATE_TRUNC('month', ac.created_at),
  ac.status;

-- Create payout notification log table
CREATE TABLE IF NOT EXISTS public.payout_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  payout_request_id UUID REFERENCES public.affiliate_payout_requests(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('payout_requested', 'payout_processing', 'payout_completed', 'payout_failed')),
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  email_sent BOOLEAN DEFAULT false,
  dashboard_shown BOOLEAN DEFAULT false,
  notification_data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on payout_notifications
ALTER TABLE public.payout_notifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for payout_notifications
CREATE POLICY "Users can view their own notifications"
  ON public.payout_notifications
  FOR SELECT
  USING (auth.uid() = affiliate_user_id);

CREATE POLICY "System can insert notifications"
  ON public.payout_notifications
  FOR INSERT
  WITH CHECK (true);

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_payout_notifications_user 
  ON public.payout_notifications(affiliate_user_id);
CREATE INDEX IF NOT EXISTS idx_payout_notifications_sent 
  ON public.payout_notifications(sent_at DESC);

-- Function to create notification when payout status changes
CREATE OR REPLACE FUNCTION public.create_payout_notification()
RETURNS TRIGGER AS $$
BEGIN
  -- Create notification on status change
  IF (TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status) THEN
    INSERT INTO public.payout_notifications (
      affiliate_user_id,
      payout_request_id,
      notification_type,
      notification_data
    ) VALUES (
      NEW.affiliate_user_id,
      NEW.id,
      CASE NEW.status
        WHEN 'processing' THEN 'payout_processing'
        WHEN 'completed' THEN 'payout_completed'
        WHEN 'failed' THEN 'payout_failed'
        ELSE 'payout_requested'
      END,
      jsonb_build_object(
        'amount_cents', NEW.amount_cents,
        'payout_method', NEW.payout_method,
        'status', NEW.status
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for payout notifications
DROP TRIGGER IF EXISTS trigger_payout_notification ON public.affiliate_payout_requests;
CREATE TRIGGER trigger_payout_notification
  AFTER INSERT OR UPDATE ON public.affiliate_payout_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.create_payout_notification();