-- Circle Questions (ASK pillar) - Already exists as circle_questions

-- Circle Content Library (LEARN pillar) - Enhance circle_learning_materials
ALTER TABLE circle_learning_materials ADD COLUMN IF NOT EXISTS pillar_type TEXT DEFAULT 'learn';
ALTER TABLE circle_learning_materials ADD COLUMN IF NOT EXISTS duration_minutes INTEGER;
ALTER TABLE circle_learning_materials ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;
ALTER TABLE circle_learning_materials ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false;

-- Circle Meeting Attendees (MEET pillar)
CREATE TABLE IF NOT EXISTS public.circle_meeting_attendees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID NOT NULL REFERENCES circle_meetings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rsvp_status TEXT NOT NULL DEFAULT 'pending', -- pending, confirmed, declined, attended
  rsvp_at TIMESTAMPTZ DEFAULT now(),
  attended_at TIMESTAMPTZ,
  notes TEXT,
  UNIQUE(meeting_id, user_id)
);

-- Enable RLS
ALTER TABLE circle_meeting_attendees ENABLE ROW LEVEL SECURITY;

-- Policies for meeting attendees
CREATE POLICY "Members can view attendees for their circle meetings"
  ON circle_meeting_attendees FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM circle_meetings cm
      JOIN circle_members cmem ON cm.circle_id = cmem.circle_id
      WHERE cm.id = circle_meeting_attendees.meeting_id
      AND cmem.user_id = auth.uid()
      AND cmem.payment_status = 'active'
    )
  );

CREATE POLICY "Members can manage their own attendance"
  ON circle_meeting_attendees FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Guides can manage all attendees"
  ON circle_meeting_attendees FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM circle_meetings cm
      JOIN circles c ON cm.circle_id = c.id
      WHERE cm.id = circle_meeting_attendees.meeting_id
      AND c.guide_id = auth.uid()
    )
  );

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_meeting_attendees_meeting_id ON circle_meeting_attendees(meeting_id);
CREATE INDEX IF NOT EXISTS idx_meeting_attendees_user_id ON circle_meeting_attendees(user_id);

-- Add pillar_type to circle_questions if it doesn't exist
ALTER TABLE circle_questions ADD COLUMN IF NOT EXISTS pillar_type TEXT DEFAULT 'ask';

-- Add featured flag to circle_questions
ALTER TABLE circle_questions ADD COLUMN IF NOT EXISTS upvote_count INTEGER DEFAULT 0;