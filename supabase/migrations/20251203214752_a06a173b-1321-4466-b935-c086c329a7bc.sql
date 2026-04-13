-- Circle Brain Configuration Table
CREATE TABLE IF NOT EXISTS public.circle_brain_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID NOT NULL REFERENCES circles(id) ON DELETE CASCADE,
  
  -- Persona configuration
  persona_name TEXT DEFAULT 'Lumina',
  persona_tone TEXT DEFAULT 'friendly_professional', -- friendly_professional, casual, formal, encouraging, direct
  persona_description TEXT,
  
  -- Knowledge base
  custom_instructions TEXT, -- Mentor's specific instructions for AI
  key_topics TEXT[], -- Primary topics this circle focuses on
  recommended_resources JSONB DEFAULT '[]'::jsonb, -- Links, books, etc. the AI should reference
  glossary JSONB DEFAULT '{}'::jsonb, -- Circle-specific terminology definitions
  
  -- Behavioral settings
  response_style TEXT DEFAULT 'balanced', -- concise, balanced, detailed
  encourage_member_interaction BOOLEAN DEFAULT true,
  auto_suggest_resources BOOLEAN DEFAULT true,
  proactive_engagement BOOLEAN DEFAULT false, -- AI initiates conversations
  
  -- Content moderation
  content_guidelines TEXT,
  restricted_topics TEXT[],
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  
  UNIQUE(circle_id)
);

-- Enable RLS
ALTER TABLE circle_brain_config ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Guides can manage their circle brain config"
  ON circle_brain_config FOR ALL
  USING (EXISTS (
    SELECT 1 FROM circles 
    WHERE circles.id = circle_brain_config.circle_id 
    AND circles.guide_id = auth.uid()
  ));

CREATE POLICY "Members can view circle brain config"
  ON circle_brain_config FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM circle_members 
    WHERE circle_members.circle_id = circle_brain_config.circle_id 
    AND circle_members.user_id = auth.uid()
    AND circle_members.payment_status = 'active'
  ));

CREATE POLICY "Admins can manage all circle brain configs"
  ON circle_brain_config FOR ALL
  USING (is_admin());

-- Create index for faster lookups
CREATE INDEX idx_circle_brain_circle_id ON circle_brain_config(circle_id);

-- Auto-create brain config when circle is created
CREATE OR REPLACE FUNCTION create_default_circle_brain()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO circle_brain_config (circle_id, created_by, key_topics)
  VALUES (NEW.id, NEW.guide_id, ARRAY[NEW.topic]);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_create_circle_brain
  AFTER INSERT ON circles
  FOR EACH ROW
  EXECUTE FUNCTION create_default_circle_brain();