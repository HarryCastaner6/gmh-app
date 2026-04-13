-- SmartTags Taxonomy System

-- Categories (top-level groupings)
CREATE TABLE public.smart_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  parent_id UUID REFERENCES public.smart_categories(id),
  icon TEXT,
  color TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- SmartTags (AI-generated and normalized tags)
CREATE TABLE public.smart_tags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  normalized_name TEXT NOT NULL,
  category_id UUID REFERENCES public.smart_categories(id),
  description TEXT,
  usage_count INTEGER DEFAULT 0,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Semantic clusters (groups of related tags)
CREATE TABLE public.semantic_clusters (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  centroid_embedding JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Tag relationships (synonyms, related, parent-child)
CREATE TABLE public.tag_relationships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tag_id UUID NOT NULL REFERENCES public.smart_tags(id) ON DELETE CASCADE,
  related_tag_id UUID NOT NULL REFERENCES public.smart_tags(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL CHECK (relationship_type IN ('synonym', 'related', 'parent', 'child')),
  strength NUMERIC(3,2) DEFAULT 1.0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(tag_id, related_tag_id, relationship_type)
);

-- Tag assignments to various entities
CREATE TABLE public.profile_tags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.smart_tags(id) ON DELETE CASCADE,
  confidence NUMERIC(3,2) DEFAULT 1.0,
  is_user_selected BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(profile_id, tag_id)
);

CREATE TABLE public.circle_tags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  circle_id UUID NOT NULL REFERENCES public.circles(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.smart_tags(id) ON DELETE CASCADE,
  confidence NUMERIC(3,2) DEFAULT 1.0,
  is_user_selected BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(circle_id, tag_id)
);

CREATE TABLE public.content_tags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  content_id UUID NOT NULL REFERENCES public.resource_library(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.smart_tags(id) ON DELETE CASCADE,
  confidence NUMERIC(3,2) DEFAULT 1.0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(content_id, tag_id)
);

CREATE TABLE public.event_tags (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.event_rsvps(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.smart_tags(id) ON DELETE CASCADE,
  confidence NUMERIC(3,2) DEFAULT 1.0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(event_id, tag_id)
);

-- Enable RLS
ALTER TABLE public.smart_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.smart_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semantic_clusters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tag_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circle_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_tags ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Everyone can read taxonomy
CREATE POLICY "Anyone can view categories" ON public.smart_categories FOR SELECT USING (true);
CREATE POLICY "Anyone can view tags" ON public.smart_tags FOR SELECT USING (true);
CREATE POLICY "Anyone can view clusters" ON public.semantic_clusters FOR SELECT USING (true);
CREATE POLICY "Anyone can view tag relationships" ON public.tag_relationships FOR SELECT USING (true);

-- Admins can manage taxonomy
CREATE POLICY "Admins can manage categories" ON public.smart_categories FOR ALL USING (is_admin());
CREATE POLICY "Admins can manage tags" ON public.smart_tags FOR ALL USING (is_admin());
CREATE POLICY "Admins can manage clusters" ON public.semantic_clusters FOR ALL USING (is_admin());
CREATE POLICY "Admins can manage relationships" ON public.tag_relationships FOR ALL USING (is_admin());

-- System can insert/update tags (for AI pipeline)
CREATE POLICY "System can insert tags" ON public.smart_tags FOR INSERT WITH CHECK (true);
CREATE POLICY "System can update tag usage" ON public.smart_tags FOR UPDATE USING (true);

-- Profile tags: users can manage their own, viewable by all
CREATE POLICY "Users can view all profile tags" ON public.profile_tags FOR SELECT USING (true);
CREATE POLICY "Users can manage their own profile tags" ON public.profile_tags FOR ALL USING (auth.uid() = profile_id);
CREATE POLICY "System can manage profile tags" ON public.profile_tags FOR ALL USING (true);

-- Circle tags: viewable by all, manageable by guide/admin
CREATE POLICY "Anyone can view circle tags" ON public.circle_tags FOR SELECT USING (true);
CREATE POLICY "Guides can manage circle tags" ON public.circle_tags FOR ALL 
  USING (EXISTS (SELECT 1 FROM circles WHERE id = circle_id AND guide_id = auth.uid()) OR is_admin());
CREATE POLICY "System can manage circle tags" ON public.circle_tags FOR ALL USING (true);

-- Content tags: viewable by all, manageable by creator/admin
CREATE POLICY "Anyone can view content tags" ON public.content_tags FOR SELECT USING (true);
CREATE POLICY "Creators can manage content tags" ON public.content_tags FOR ALL 
  USING (EXISTS (SELECT 1 FROM resource_library WHERE id = content_id AND created_by = auth.uid()) OR is_admin());

-- Event tags: viewable by all
CREATE POLICY "Anyone can view event tags" ON public.event_tags FOR SELECT USING (true);
CREATE POLICY "Admins can manage event tags" ON public.event_tags FOR ALL USING (is_admin());

-- Create indexes for performance
CREATE INDEX idx_smart_tags_category ON public.smart_tags(category_id);
CREATE INDEX idx_smart_tags_normalized ON public.smart_tags(normalized_name);
CREATE INDEX idx_profile_tags_profile ON public.profile_tags(profile_id);
CREATE INDEX idx_profile_tags_tag ON public.profile_tags(tag_id);
CREATE INDEX idx_circle_tags_circle ON public.circle_tags(circle_id);
CREATE INDEX idx_circle_tags_tag ON public.circle_tags(tag_id);
CREATE INDEX idx_content_tags_content ON public.content_tags(content_id);
CREATE INDEX idx_event_tags_event ON public.event_tags(event_id);

-- Seed initial categories
INSERT INTO public.smart_categories (name, description, icon) VALUES
('Career & Business', 'Professional development, entrepreneurship, leadership', 'briefcase'),
('Personal Growth', 'Self-improvement, mindset, habits, wellness', 'heart'),
('Technology', 'Software, AI, data, digital skills', 'cpu'),
('Creative', 'Arts, writing, design, music', 'palette'),
('Finance', 'Investing, budgeting, wealth building', 'dollar-sign'),
('Relationships', 'Communication, networking, social skills', 'users'),
('Health & Wellness', 'Physical health, mental health, fitness', 'activity'),
('Spirituality', 'Purpose, meaning, consciousness, mindfulness', 'sun'),
('Education', 'Learning, teaching, academic pursuits', 'book-open'),
('Life Transitions', 'Career changes, retirement, major life events', 'compass');