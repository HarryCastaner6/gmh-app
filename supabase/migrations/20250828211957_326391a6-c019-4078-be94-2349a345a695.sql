-- Fix critical security vulnerabilities identified in security review

-- 1. Secure profiles table - prevent unauthorized admin privilege escalation
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

-- Create more secure profile update policy that prevents is_admin changes
CREATE POLICY "Users can update own profile (except admin status)" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = id)
WITH CHECK (
  auth.uid() = id AND 
  -- Prevent users from changing their own admin status
  (OLD.is_admin = NEW.is_admin OR NEW.is_admin IS NULL)
);

-- Create admin-only policy for changing admin status
CREATE POLICY "Only admins can change admin status" 
ON public.profiles 
FOR UPDATE 
USING (
  auth.uid() IN (
    SELECT id FROM public.profiles WHERE is_admin = true
  )
)
WITH CHECK (
  auth.uid() IN (
    SELECT id FROM public.profiles WHERE is_admin = true
  )
);

-- 2. Secure membership_stats table - require authentication
DROP POLICY IF EXISTS "Anyone can view membership stats" ON public.membership_stats;

CREATE POLICY "Authenticated users can view membership stats" 
ON public.membership_stats 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 3. Secure membership_tiers table - require authentication  
DROP POLICY IF EXISTS "Anyone can view membership tiers" ON public.membership_tiers;

CREATE POLICY "Authenticated users can view membership tiers" 
ON public.membership_tiers 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 4. Secure documents table - require authentication for access
DROP POLICY IF EXISTS "Users can view approved documents" ON public.documents;

CREATE POLICY "Authenticated users can view documents" 
ON public.documents 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 5. Add audit logging for admin privilege changes
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID NOT NULL REFERENCES auth.users(id),
  target_user_id UUID NOT NULL REFERENCES auth.users(id),
  action TEXT NOT NULL,
  old_value JSONB,
  new_value JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on audit log
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Only admins can view audit logs" 
ON public.admin_audit_log 
FOR SELECT 
USING (
  auth.uid() IN (
    SELECT id FROM public.profiles WHERE is_admin = true
  )
);

-- Create function to log admin actions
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

-- Create trigger for admin action logging
DROP TRIGGER IF EXISTS admin_action_audit_trigger ON public.profiles;
CREATE TRIGGER admin_action_audit_trigger
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION log_admin_action();