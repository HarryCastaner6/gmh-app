-- Create IP tracking table for visitor and user login tracking
CREATE TABLE public.ip_tracking (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_address text NOT NULL,
  user_id uuid REFERENCES auth.users(id),
  location_data jsonb,
  user_agent text,
  page_url text,
  session_id text,
  login_time timestamp with time zone,
  visit_time timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on IP tracking table
ALTER TABLE public.ip_tracking ENABLE ROW LEVEL SECURITY;

-- Create policy for admins to view all IP tracking data
CREATE POLICY "Admins can view all IP tracking data"
  ON public.ip_tracking FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND is_admin = true
    )
  );

-- Create policy for system to insert tracking data
CREATE POLICY "System can insert IP tracking data"
  ON public.ip_tracking FOR INSERT
  WITH CHECK (true);

-- Create policy for system to update tracking data
CREATE POLICY "System can update IP tracking data"
  ON public.ip_tracking FOR UPDATE
  USING (true);

-- Create index for faster queries
CREATE INDEX idx_ip_tracking_user_id ON public.ip_tracking(user_id);
CREATE INDEX idx_ip_tracking_ip_address ON public.ip_tracking(ip_address);
CREATE INDEX idx_ip_tracking_visit_time ON public.ip_tracking(visit_time);
CREATE INDEX idx_ip_tracking_login_time ON public.ip_tracking(login_time);