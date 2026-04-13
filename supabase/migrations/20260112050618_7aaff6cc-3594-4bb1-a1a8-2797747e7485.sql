-- Update the log_admin_action trigger to handle null admin_id gracefully
CREATE OR REPLACE FUNCTION public.log_admin_action()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- Only log when is_admin field changes AND we have an admin_id
  IF OLD.is_admin IS DISTINCT FROM NEW.is_admin AND auth.uid() IS NOT NULL THEN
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
$function$;