
-- Profile reports table for user-reported profiles
CREATE TABLE public.profile_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reported_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.profile_reports ENABLE ROW LEVEL SECURITY;

-- Users can insert reports
CREATE POLICY "Users can create reports" ON public.profile_reports
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = reporter_id);

-- Users can view their own reports
CREATE POLICY "Users can view own reports" ON public.profile_reports
  FOR SELECT TO authenticated
  USING (auth.uid() = reporter_id);

-- Admins can view all reports
CREATE POLICY "Admins can view all reports" ON public.profile_reports
  FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));

-- Admins can update reports
CREATE POLICY "Admins can update reports" ON public.profile_reports
  FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()));

-- Create notification for admins when a report is filed
CREATE OR REPLACE FUNCTION public.notify_admins_on_profile_report()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  admin_record RECORD;
  reporter_name TEXT;
  reported_name TEXT;
BEGIN
  SELECT COALESCE(full_name, email, 'Unknown') INTO reporter_name FROM profiles WHERE id = NEW.reporter_id;
  SELECT COALESCE(full_name, email, 'Unknown') INTO reported_name FROM profiles WHERE id = NEW.reported_profile_id;
  
  FOR admin_record IN SELECT id FROM profiles WHERE is_admin = true LOOP
    INSERT INTO public.user_notifications (user_id, type, title, message, data)
    VALUES (
      admin_record.id,
      'profile_reported',
      'Profile Reported',
      reporter_name || ' reported ' || reported_name || ': ' || LEFT(NEW.reason, 80),
      jsonb_build_object(
        'report_id', NEW.id,
        'reporter_id', NEW.reporter_id,
        'reported_profile_id', NEW.reported_profile_id,
        'reason', NEW.reason
      )
    );
  END LOOP;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_profile_report_notify_admins
  AFTER INSERT ON public.profile_reports
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_admins_on_profile_report();
