-- Allow senders (finders) to update their own messages (e.g., mark as read)
CREATE POLICY "Senders can update their own messages"
ON public.mentor_contact_messages
FOR UPDATE
TO authenticated
USING (auth.uid() = sender_id);

-- Add indexes for better performance on the messaging queries
CREATE INDEX IF NOT EXISTS idx_mentor_contact_messages_reply_to_id 
ON public.mentor_contact_messages(reply_to_id);

CREATE INDEX IF NOT EXISTS idx_mentor_contact_messages_sender_id 
ON public.mentor_contact_messages(sender_id);

CREATE INDEX IF NOT EXISTS idx_mentor_contact_messages_mentor_id 
ON public.mentor_contact_messages(mentor_id);

CREATE INDEX IF NOT EXISTS idx_mentor_contact_messages_created_at 
ON public.mentor_contact_messages(created_at DESC);