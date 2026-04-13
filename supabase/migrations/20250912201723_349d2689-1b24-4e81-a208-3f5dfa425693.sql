-- Fix search path security for existing functions
DROP FUNCTION IF EXISTS public.is_alpha_approved(text);
DROP FUNCTION IF EXISTS public.approve_from_waitlist(text, uuid);

-- Recreate functions with proper search path
CREATE OR REPLACE FUNCTION public.is_alpha_approved(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM public.alpha_approvals 
    WHERE email = user_email 
      AND status = 'approved'
  );
$$;

-- Create function to move waitlist to approval
CREATE OR REPLACE FUNCTION public.approve_from_waitlist(waitlist_email text, approver_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  approval_id uuid;
  waitlist_record RECORD;
BEGIN
  -- Get waitlist record
  SELECT * INTO waitlist_record 
  FROM public.alpha_waitlist 
  WHERE email = waitlist_email AND status = 'waiting';
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Email not found in waitlist or already processed';
  END IF;
  
  -- Create approval record
  INSERT INTO public.alpha_approvals (
    email, 
    full_name, 
    status, 
    approved_at, 
    approved_by,
    notes
  ) VALUES (
    waitlist_record.email,
    waitlist_record.full_name,
    'approved',
    now(),
    approver_id,
    'Approved from waitlist'
  ) RETURNING id INTO approval_id;
  
  -- Update waitlist status
  UPDATE public.alpha_waitlist 
  SET status = 'approved', converted_at = now()
  WHERE email = waitlist_email;
  
  RETURN approval_id;
END;
$$;