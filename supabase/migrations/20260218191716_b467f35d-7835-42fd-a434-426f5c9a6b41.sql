
-- Create table for mentor contact messages
CREATE TABLE public.mentor_contact_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL REFERENCES public.profiles(id),
  mentor_id UUID NOT NULL REFERENCES public.profiles(id),
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.mentor_contact_messages ENABLE ROW LEVEL SECURITY;

-- Sender can insert their own messages
CREATE POLICY "Users can send messages to mentors"
  ON public.mentor_contact_messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

-- Sender can view their sent messages
CREATE POLICY "Users can view their sent messages"
  ON public.mentor_contact_messages FOR SELECT
  USING (auth.uid() = sender_id);

-- Mentor can view messages sent to them
CREATE POLICY "Mentors can view messages sent to them"
  ON public.mentor_contact_messages FOR SELECT
  USING (auth.uid() = mentor_id);

-- Mentor can update (mark as read)
CREATE POLICY "Mentors can update their received messages"
  ON public.mentor_contact_messages FOR UPDATE
  USING (auth.uid() = mentor_id);
