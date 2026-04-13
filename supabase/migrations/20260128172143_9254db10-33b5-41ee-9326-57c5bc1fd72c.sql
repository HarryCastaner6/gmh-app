-- FYM Cockpit: Channels table for tracking acquisition sources
CREATE TABLE IF NOT EXISTS public.channels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'organic', -- organic, paid, referral, partner
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  partner_id UUID,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add channel_id to analytics_events for attribution
ALTER TABLE public.analytics_events 
ADD COLUMN IF NOT EXISTS channel_id UUID REFERENCES public.channels(id),
ADD COLUMN IF NOT EXISTS role TEXT, -- mentor, mentee, guest
ADD COLUMN IF NOT EXISTS device_type TEXT,
ADD COLUMN IF NOT EXISTS referrer_url TEXT;

-- Create index for performance on analytics queries
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON public.analytics_events(created_at);
CREATE INDEX IF NOT EXISTS idx_analytics_events_event_type ON public.analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON public.analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_channel_id ON public.analytics_events(channel_id);

-- Enable RLS on channels
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;

-- Channels can be read by admins only
CREATE POLICY "Admins can view channels" ON public.channels
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
  );

CREATE POLICY "Admins can manage channels" ON public.channels
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
  );

-- Insert some default channels
INSERT INTO public.channels (name, type, utm_source, utm_medium) VALUES
  ('Organic Search', 'organic', 'google', 'organic'),
  ('Direct Traffic', 'organic', 'direct', 'none'),
  ('Instagram', 'organic', 'instagram', 'social'),
  ('LinkedIn', 'organic', 'linkedin', 'social'),
  ('TikTok', 'organic', 'tiktok', 'social'),
  ('Facebook Ads', 'paid', 'facebook', 'cpc'),
  ('Google Ads', 'paid', 'google', 'cpc'),
  ('Referral Program', 'referral', 'referral', 'referral'),
  ('Partner - Affiliates', 'partner', 'affiliate', 'partner')
ON CONFLICT DO NOTHING;

-- Create updated_at trigger for channels
CREATE TRIGGER update_channels_updated_at
  BEFORE UPDATE ON public.channels
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();