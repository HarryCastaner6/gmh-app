-- Add missing audit trigger for admin privilege changes
CREATE OR REPLACE FUNCTION log_admin_action()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log when is_admin field changes
  IF OLD.is_admin IS DISTINCT FROM NEW.is_admin THEN
    INSERT INTO public.admin_audit_log (
      admin_id,
      target_user_id,
      action,
      old_value,
      new_value
    ) VALUES (
      auth.uid(),
      NEW.id,
      'admin_status_change',
      jsonb_build_object('is_admin', OLD.is_admin),
      jsonb_build_object('is_admin', NEW.is_admin)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the audit trigger
DROP TRIGGER IF EXISTS admin_action_audit_trigger ON public.profiles;
CREATE TRIGGER admin_action_audit_trigger
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION log_admin_action();