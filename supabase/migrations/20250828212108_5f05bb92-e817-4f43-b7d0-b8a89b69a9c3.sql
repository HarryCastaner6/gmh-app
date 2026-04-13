-- Fix remaining security vulnerabilities

-- 1. Update membership_stats to require authentication (if policy exists, drop and recreate)
DROP POLICY IF EXISTS "Anyone can view membership stats" ON public.membership_stats;
CREATE POLICY "Authenticated users can view membership stats" 
ON public.membership_stats 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 2. Update membership_tiers to require authentication (if policy exists, drop and recreate)  
DROP POLICY IF EXISTS "Anyone can view membership tiers" ON public.membership_tiers;
CREATE POLICY "Authenticated users can view membership tiers" 
ON public.membership_tiers 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 3. Update documents table to require authentication (if policy exists, drop and recreate)
DROP POLICY IF EXISTS "Users can view approved documents" ON public.documents;
CREATE POLICY "Authenticated users can view documents" 
ON public.documents 
FOR SELECT 
USING (auth.uid() IS NOT NULL);

-- 4. Create admin audit log table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.admin_audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_id UUID NOT NULL,
  target_user_id UUID NOT NULL, 
  action TEXT NOT NULL,
  old_value JSONB,
  new_value JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on audit log
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;

-- Create audit log policy if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE schemaname = 'public' 
        AND tablename = 'admin_audit_log' 
        AND policyname = 'Only admins can view audit logs'
    ) THEN
        EXECUTE 'CREATE POLICY "Only admins can view audit logs" 
        ON public.admin_audit_log 
        FOR SELECT 
        USING (is_admin())';
    END IF;
END $$;

-- Create admin logging function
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

-- Create trigger if not exists
DROP TRIGGER IF EXISTS admin_action_audit_trigger ON public.profiles;
CREATE TRIGGER admin_action_audit_trigger
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION log_admin_action();