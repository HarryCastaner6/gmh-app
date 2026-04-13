-- Create table for message reactions
CREATE TABLE public.circle_message_reactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id UUID NOT NULL REFERENCES public.circle_messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reaction_type TEXT NOT NULL CHECK (reaction_type IN ('ascending', 'onFire', 'brainPower')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(message_id, user_id, reaction_type)
);

-- Enable RLS
ALTER TABLE public.circle_message_reactions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view reactions on messages in circles they belong to
CREATE POLICY "Users can view reactions in their circles"
ON public.circle_message_reactions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.circle_messages cm
    JOIN public.circle_members mem ON cm.circle_id = mem.circle_id
    WHERE cm.id = message_id AND mem.user_id = auth.uid()
  )
);

-- Policy: Users can add their own reactions
CREATE POLICY "Users can add their own reactions"
ON public.circle_message_reactions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can remove their own reactions
CREATE POLICY "Users can remove their own reactions"
ON public.circle_message_reactions
FOR DELETE
USING (auth.uid() = user_id);

-- Create index for faster lookups
CREATE INDEX idx_message_reactions_message_id ON public.circle_message_reactions(message_id);
CREATE INDEX idx_message_reactions_user_id ON public.circle_message_reactions(user_id);