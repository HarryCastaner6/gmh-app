
-- Content flags table for AI monitoring
CREATE TABLE IF NOT EXISTS public.content_flags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  flag_source TEXT NOT NULL DEFAULT 'ai_scan', -- 'ai_scan', 'user_report', 'manual'
  severity TEXT NOT NULL DEFAULT 'low', -- 'low', 'medium', 'high', 'critical'
  content_type TEXT NOT NULL, -- 'profile_bio', 'circle_description', 'circle_message', 'library_content', 'question'
  content_snippet TEXT, -- The flagged text
  content_id TEXT, -- Reference to the specific content (circle_id, message_id, etc.)
  reason TEXT NOT NULL, -- Why it was flagged
  ai_confidence DECIMAL(5,4), -- AI confidence score 0-1
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'reviewed', 'dismissed', 'action_taken'
  action_taken TEXT, -- What was done: 'suspended', 'warned', 'content_removed', 'dismissed'
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.content_flags ENABLE ROW LEVEL SECURITY;

-- Only admins can view/manage flags
CREATE POLICY "Admins can view all flags" ON public.content_flags
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update flags" ON public.content_flags
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Edge functions can insert flags (service role)
CREATE POLICY "Service can insert flags" ON public.content_flags
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- Index for quick lookups
CREATE INDEX idx_content_flags_user ON public.content_flags(user_id);
CREATE INDEX idx_content_flags_status ON public.content_flags(status);
CREATE INDEX idx_content_flags_severity ON public.content_flags(severity);

-- Function to check if a user is currently suspended
CREATE OR REPLACE FUNCTION public.is_user_suspended(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.content_flags
    WHERE user_id = p_user_id
    AND status = 'action_taken'
    AND action_taken = 'suspended'
    AND (reviewed_at > now() - INTERVAL '30 days' OR reviewed_at IS NULL)
  );
$$;

-- Trigger to auto-suspend on critical flags
CREATE OR REPLACE FUNCTION public.handle_critical_content_flag()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Auto-suspend on critical severity
  IF NEW.severity = 'critical' THEN
    NEW.status := 'action_taken';
    NEW.action_taken := 'suspended';
    
    -- Hide the mentor profile
    UPDATE public.profiles
    SET mentor_verification_status = 'suspended'
    WHERE id = NEW.user_id
    AND mentor_verification_status != 'suspended';
  END IF;
  
  -- Notify admins for medium+ severity
  IF NEW.severity IN ('medium', 'high', 'critical') THEN
    INSERT INTO public.user_notifications (user_id, type, title, message, data)
    SELECT 
      p.id,
      'content_flag',
      CASE NEW.severity
        WHEN 'critical' THEN '🚨 CRITICAL: Content Flag - Auto Suspended'
        WHEN 'high' THEN '⚠️ HIGH: Content Flag Needs Review'
        ELSE '📋 Content Flag for Review'
      END,
      'User content flagged: ' || LEFT(COALESCE(NEW.reason, 'Unknown reason'), 100),
      jsonb_build_object(
        'flag_id', NEW.id,
        'user_id', NEW.user_id,
        'severity', NEW.severity,
        'content_type', NEW.content_type,
        'reason', NEW.reason,
        'link', '/admin'
      )
    FROM public.profiles p
    WHERE p.is_admin = true;
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_content_flag_insert
  BEFORE INSERT ON public.content_flags
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_critical_content_flag();
