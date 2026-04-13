
-- Add reply_to_id for threaded messaging
ALTER TABLE public.mentor_contact_messages 
ADD COLUMN IF NOT EXISTS reply_to_id uuid REFERENCES public.mentor_contact_messages(id) ON DELETE SET NULL;

-- Add index for faster thread lookups
CREATE INDEX IF NOT EXISTS idx_mentor_contact_messages_reply_to ON public.mentor_contact_messages(reply_to_id);

-- Add index for faster inbox queries
CREATE INDEX IF NOT EXISTS idx_mentor_contact_messages_mentor_id ON public.mentor_contact_messages(mentor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mentor_contact_messages_sender_id ON public.mentor_contact_messages(sender_id, created_at DESC);
