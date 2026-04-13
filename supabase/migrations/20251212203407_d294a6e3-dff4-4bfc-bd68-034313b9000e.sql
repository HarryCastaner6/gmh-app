-- Add handle column to profiles for public mentor pages
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS handle TEXT UNIQUE;

-- Create index for fast handle lookups
CREATE INDEX IF NOT EXISTS idx_profiles_handle ON public.profiles(handle);

-- Add email_notifications_enabled preference
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS email_notifications_enabled BOOLEAN DEFAULT true;

-- Create table for conversation highlights (auto-surfaced content for Learn tab)
CREATE TABLE IF NOT EXISTS public.circle_conversation_highlights (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  circle_id UUID NOT NULL REFERENCES public.circles(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN ('conversation', 'forum')),
  source_id UUID NOT NULL,
  title TEXT NOT NULL,
  content_preview TEXT,
  highlighted_by UUID REFERENCES public.profiles(id),
  auto_generated BOOLEAN DEFAULT false,
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.circle_conversation_highlights ENABLE ROW LEVEL SECURITY;

-- RLS policies for conversation highlights
CREATE POLICY "Members can view circle highlights"
ON public.circle_conversation_highlights
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.circle_members
    WHERE circle_id = circle_conversation_highlights.circle_id
    AND user_id = auth.uid()
    AND payment_status = 'active'
  )
  OR EXISTS (
    SELECT 1 FROM public.circles
    WHERE id = circle_conversation_highlights.circle_id
    AND guide_id = auth.uid()
  )
);

CREATE POLICY "Guides can manage circle highlights"
ON public.circle_conversation_highlights
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.circles
    WHERE id = circle_conversation_highlights.circle_id
    AND guide_id = auth.uid()
  )
);