-- Add RLS policy to allow thread participants to see all replies in their threads
CREATE POLICY "Thread participants can view replies"
ON public.mentor_contact_messages
FOR SELECT
TO authenticated
USING (
  reply_to_id IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.mentor_contact_messages root
    WHERE root.id = mentor_contact_messages.reply_to_id
    AND (root.sender_id = auth.uid() OR root.mentor_id = auth.uid())
  )
);