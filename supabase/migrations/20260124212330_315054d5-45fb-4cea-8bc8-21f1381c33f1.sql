-- Create table to store platform error logs
CREATE TABLE IF NOT EXISTS public.platform_error_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  error_message TEXT NOT NULL,
  error_stack TEXT,
  component_stack TEXT,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  page_url TEXT,
  user_agent TEXT,
  error_type TEXT NOT NULL DEFAULT 'frontend',
  severity TEXT NOT NULL DEFAULT 'low',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  resolution_notes TEXT
);

-- Create table to store platform heartbeats
CREATE TABLE IF NOT EXISTS public.platform_heartbeats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  checked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  overall_status TEXT NOT NULL DEFAULT 'healthy',
  health_checks JSONB NOT NULL DEFAULT '[]',
  metrics JSONB DEFAULT '{}'
);

-- Enable RLS
ALTER TABLE public.platform_error_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_heartbeats ENABLE ROW LEVEL SECURITY;

-- Allow service role to insert error logs (from edge function)
CREATE POLICY "Service role can manage error logs"
ON public.platform_error_logs
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Allow admins to view and update error logs
CREATE POLICY "Admins can view error logs"
ON public.platform_error_logs
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_admin = true
  )
);

CREATE POLICY "Admins can update error logs"
ON public.platform_error_logs
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_admin = true
  )
);

-- Allow service role to manage heartbeats
CREATE POLICY "Service role can manage heartbeats"
ON public.platform_heartbeats
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Allow admins to view heartbeats
CREATE POLICY "Admins can view heartbeats"
ON public.platform_heartbeats
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_admin = true
  )
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_error_logs_created_at ON public.platform_error_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_error_logs_severity ON public.platform_error_logs(severity);
CREATE INDEX IF NOT EXISTS idx_error_logs_user_id ON public.platform_error_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_heartbeats_checked_at ON public.platform_heartbeats(checked_at DESC);