-- Circle Messages/Chat System
CREATE TABLE IF NOT EXISTS circle_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID NOT NULL REFERENCES circles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  is_lumina_message BOOLEAN DEFAULT FALSE,
  message_text TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  parent_message_id UUID REFERENCES circle_messages(id) ON DELETE CASCADE
);

-- Circle Images
CREATE TABLE IF NOT EXISTS circle_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID NOT NULL REFERENCES circles(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sample Circles (for "Coming Soon" display)
CREATE TABLE IF NOT EXISTS sample_circles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  sample_content TEXT,
  preview_image_url TEXT,
  mentor_name TEXT,
  tags TEXT[],
  estimated_launch_date DATE,
  is_active BOOLEAN DEFAULT TRUE,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lumina Onboarding Sessions
CREATE TABLE IF NOT EXISTS lumina_onboarding_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  circle_id UUID REFERENCES circles(id) ON DELETE CASCADE,
  session_type TEXT NOT NULL, -- 'circle_onboarding', 'platform_onboarding'
  conversation_data JSONB DEFAULT '[]'::jsonb,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- RLS Policies for circle_messages
ALTER TABLE circle_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view messages in their circles"
  ON circle_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM circle_members
      WHERE circle_members.circle_id = circle_messages.circle_id
      AND circle_members.user_id = auth.uid()
      AND circle_members.payment_status = 'active'
    )
    OR
    -- Public can view founding members circle messages
    EXISTS (
      SELECT 1 FROM circles
      WHERE circles.id = circle_messages.circle_id
      AND circles.name = 'Founding Members Circle'
    )
  );

CREATE POLICY "Members can insert messages in their circles"
  ON circle_messages FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM circle_members
      WHERE circle_members.circle_id = circle_messages.circle_id
      AND circle_members.user_id = auth.uid()
      AND circle_members.payment_status = 'active'
    )
  );

CREATE POLICY "System can insert Lumina messages"
  ON circle_messages FOR INSERT
  WITH CHECK (is_lumina_message = true);

CREATE POLICY "Users can update their own messages"
  ON circle_messages FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policies for circle_images
ALTER TABLE circle_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members can view images in their circles"
  ON circle_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM circle_members
      WHERE circle_members.circle_id = circle_images.circle_id
      AND circle_members.user_id = auth.uid()
      AND circle_members.payment_status = 'active'
    )
  );

CREATE POLICY "Members can upload images to their circles"
  ON circle_images FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM circle_members
      WHERE circle_members.circle_id = circle_images.circle_id
      AND circle_members.user_id = auth.uid()
      AND circle_members.payment_status = 'active'
    )
  );

-- RLS Policies for sample_circles
ALTER TABLE sample_circles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view active sample circles"
  ON sample_circles FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage sample circles"
  ON sample_circles FOR ALL
  USING (is_admin());

-- RLS Policies for lumina_onboarding_sessions
ALTER TABLE lumina_onboarding_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own onboarding sessions"
  ON lumina_onboarding_sessions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own onboarding sessions"
  ON lumina_onboarding_sessions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own onboarding sessions"
  ON lumina_onboarding_sessions FOR UPDATE
  USING (auth.uid() = user_id);

-- Function to create Founding Members Circle
CREATE OR REPLACE FUNCTION create_founding_members_circle()
RETURNS UUID AS $$
DECLARE
  circle_id UUID;
BEGIN
  -- Check if Founding Members Circle already exists
  SELECT id INTO circle_id
  FROM circles
  WHERE name = 'Founding Members Circle'
  LIMIT 1;

  -- If not exists, create it
  IF circle_id IS NULL THEN
    INSERT INTO circles (
      name,
      description,
      topic,
      price_cents,
      max_members,
      visibility,
      status,
      requires_approval,
      is_active
    ) VALUES (
      'Founding Members Circle',
      'Exclusive circle for founding members of Find Your Mentor. Join discussions, share insights, and help shape the future of mentorship.',
      'Community & Platform Development',
      0, -- Free for founding members
      1000,
      'public', -- Public can view
      'active',
      false, -- No approval needed for founding members
      true
    )
    RETURNING id INTO circle_id;
  END IF;

  RETURN circle_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to auto-enroll founding members
CREATE OR REPLACE FUNCTION auto_enroll_founding_members()
RETURNS void AS $$
DECLARE
  founding_circle_id UUID;
BEGIN
  -- Get or create Founding Members Circle
  founding_circle_id := create_founding_members_circle();

  -- Enroll all founding members who aren't already enrolled
  INSERT INTO circle_members (circle_id, user_id, role, payment_status)
  SELECT 
    founding_circle_id,
    p.id,
    'member',
    'active'
  FROM profiles p
  WHERE p.is_founding_member = true
  AND NOT EXISTS (
    SELECT 1 FROM circle_members cm
    WHERE cm.circle_id = founding_circle_id
    AND cm.user_id = p.id
  );

  -- Update current_members count
  UPDATE circles
  SET current_members = (
    SELECT COUNT(*) FROM circle_members
    WHERE circle_id = founding_circle_id
    AND payment_status = 'active'
  )
  WHERE id = founding_circle_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to auto-enroll new founding members
CREATE OR REPLACE FUNCTION auto_enroll_new_founding_member()
RETURNS TRIGGER AS $$
DECLARE
  founding_circle_id UUID;
BEGIN
  IF NEW.is_founding_member = true AND (OLD.is_founding_member IS NULL OR OLD.is_founding_member = false) THEN
    founding_circle_id := create_founding_members_circle();
    
    INSERT INTO circle_members (circle_id, user_id, role, payment_status)
    VALUES (founding_circle_id, NEW.id, 'member', 'active')
    ON CONFLICT DO NOTHING;
    
    -- Update current_members count
    UPDATE circles
    SET current_members = (
      SELECT COUNT(*) FROM circle_members
      WHERE circle_id = founding_circle_id
      AND payment_status = 'active'
    )
    WHERE id = founding_circle_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS auto_enroll_founding_member_trigger ON profiles;
CREATE TRIGGER auto_enroll_founding_member_trigger
  AFTER INSERT OR UPDATE OF is_founding_member ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION auto_enroll_new_founding_member();

-- Insert sample circles for "Coming Soon" display
INSERT INTO sample_circles (name, description, sample_content, mentor_name, tags, estimated_launch_date, display_order)
VALUES 
  (
    'Product Management Mastery',
    'Learn product strategy, roadmap planning, and stakeholder management from experienced PMs at top tech companies.',
    'Weekly live sessions, curated resources, real-world case studies, and Q&A with industry leaders.',
    'Sarah Johnson',
    ARRAY['Product Management', 'Tech', 'Strategy'],
    '2025-12-15',
    1
  ),
  (
    'Software Engineering Excellence',
    'Master system design, coding best practices, and career growth strategies with senior engineers.',
    'Code reviews, architecture discussions, interview prep, and mentorship from FAANG engineers.',
    'Michael Chen',
    ARRAY['Software Engineering', 'Tech', 'Career Growth'],
    '2025-12-20',
    2
  ),
  (
    'Entrepreneurship & Startups',
    'Navigate the startup journey from idea to scale with founders who have built successful companies.',
    'Fundraising strategies, product-market fit workshops, growth tactics, and founder community.',
    'Lisa Rodriguez',
    ARRAY['Entrepreneurship', 'Startups', 'Business'],
    '2026-01-05',
    3
  )
ON CONFLICT DO NOTHING;

-- Execute the auto-enrollment for existing founding members
SELECT auto_enroll_founding_members();