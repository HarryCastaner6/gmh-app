-- Drop the recursive policy
DROP POLICY IF EXISTS "Thread participants can view replies" ON public.mentor_contact_messages;

-- Create a SECURITY DEFINER function to check thread participation without triggering RLS
CREATE OR REPLACE FUNCTION public.is_thread_participant(_reply_to_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.mentor_contact_messages
    WHERE id = _reply_to_id
    AND (sender_id = _user_id OR mentor_id = _user_id)
  )
$$;

-- Re-create the policy using the security definer function
CREATE POLICY "Thread participants can view replies"
ON public.mentor_contact_messages
FOR SELECT
TO authenticated
USING (
  reply_to_id IS NOT NULL
  AND public.is_thread_participant(reply_to_id, auth.uid())
);