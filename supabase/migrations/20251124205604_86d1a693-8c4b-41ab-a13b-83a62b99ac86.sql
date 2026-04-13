-- Create circles table
CREATE TABLE IF NOT EXISTS public.circles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  topic TEXT NOT NULL,
  guide_id UUID REFERENCES public.profiles(id),
  max_members INTEGER DEFAULT 30,
  current_members INTEGER DEFAULT 0,
  price_cents INTEGER NOT NULL,
  status TEXT DEFAULT 'coming_soon' CHECK (status IN ('coming_soon', 'active', 'full', 'archived')),
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create council_members table
CREATE TABLE IF NOT EXISTS public.council_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id),
  role TEXT DEFAULT 'council' CHECK (role IN ('guide', 'council', 'moderator')),
  revenue_split_pct DECIMAL(5,2) DEFAULT 0,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(circle_id, user_id)
);

-- Create circle_members table
CREATE TABLE IF NOT EXISTS public.circle_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  role TEXT DEFAULT 'member' CHECK (role IN ('member', 'admin')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'active', 'past_due', 'cancelled')),
  UNIQUE(circle_id, user_id)
);

-- Create circle_content table
CREATE TABLE IF NOT EXISTS public.circle_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE,
  pillar_type TEXT NOT NULL CHECK (pillar_type IN ('ask', 'learn', 'meet')),
  title TEXT NOT NULL,
  content TEXT,
  content_url TEXT,
  author_id UUID REFERENCES public.profiles(id),
  posted_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  is_published BOOLEAN DEFAULT false
);

-- Create circle_payments table
CREATE TABLE IF NOT EXISTS public.circle_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id),
  circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE,
  amount_cents INTEGER NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  billing_cycle DATE NOT NULL,
  next_due DATE,
  stripe_payment_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create revenue_splits table
CREATE TABLE IF NOT EXISTS public.revenue_splits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE,
  guide_pct DECIMAL(5,2) DEFAULT 65.00,
  council_pct DECIMAL(5,2) DEFAULT 15.00,
  platform_pct DECIMAL(5,2) DEFAULT 20.00,
  month DATE NOT NULL,
  total_revenue_cents INTEGER DEFAULT 0,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(circle_id, month)
);

-- Create circle_notifications table for "Notify Me" signups
CREATE TABLE IF NOT EXISTS public.circle_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  circle_id UUID REFERENCES public.circles(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  notified_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(circle_id, email)
);

-- Add RLS policies
ALTER TABLE public.circles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.council_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circle_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circle_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circle_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circle_notifications ENABLE ROW LEVEL SECURITY;

-- Circles: Anyone can view, admins can manage
CREATE POLICY "Anyone can view circles" ON public.circles
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage circles" ON public.circles
  FOR ALL USING (is_admin());

-- Council members: Members can view their own, admins can manage
CREATE POLICY "Users can view council for their circles" ON public.council_members
  FOR SELECT USING (
    auth.uid() = user_id OR 
    EXISTS (SELECT 1 FROM public.circle_members WHERE circle_id = council_members.circle_id AND user_id = auth.uid())
  );

CREATE POLICY "Admins can manage council" ON public.council_members
  FOR ALL USING (is_admin());

-- Circle members: Members can view their own circles
CREATE POLICY "Users can view their circle memberships" ON public.circle_members
  FOR SELECT USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Admins can manage members" ON public.circle_members
  FOR ALL USING (is_admin());

-- Circle content: Members can view content from their circles
CREATE POLICY "Members can view published content" ON public.circle_content
  FOR SELECT USING (
    is_published = true AND (
      EXISTS (SELECT 1 FROM public.circle_members WHERE circle_id = circle_content.circle_id AND user_id = auth.uid()) OR
      is_admin()
    )
  );

CREATE POLICY "Admins can manage content" ON public.circle_content
  FOR ALL USING (is_admin());

-- Payments: Users can view their own payments
CREATE POLICY "Users can view their own payments" ON public.circle_payments
  FOR SELECT USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "System can insert payments" ON public.circle_payments
  FOR INSERT WITH CHECK (true);

-- Revenue splits: Admins only
CREATE POLICY "Admins can manage revenue splits" ON public.revenue_splits
  FOR ALL USING (is_admin());

-- Circle notifications: Anyone can sign up
CREATE POLICY "Anyone can sign up for notifications" ON public.circle_notifications
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view notifications" ON public.circle_notifications
  FOR SELECT USING (is_admin());

-- Add update trigger for circles
CREATE TRIGGER update_circles_updated_at
  BEFORE UPDATE ON public.circles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample circles data
INSERT INTO public.circles (name, description, topic, price_cents, max_members, current_members, status, image_url)
VALUES 
  ('Writing for Impact', 'Master the art of persuasive writing and storytelling. Learn frameworks used by top content creators and business leaders.', 'Writing & Communication', 1000, 30, 0, 'coming_soon', '/lovable-uploads/hero-background-fym.png'),
  ('Leadership Essentials', 'Develop core leadership skills through practical exercises and peer learning. Perfect for emerging leaders and managers.', 'Leadership & Management', 1200, 25, 0, 'coming_soon', '/lovable-uploads/mentors-hero-bg.jpeg'),
  ('Digital Marketing Mastery', 'Learn modern marketing strategies, SEO, content marketing, and social media growth from industry practitioners.', 'Marketing & Growth', 800, 40, 0, 'coming_soon', '/lovable-uploads/finders-hero-bg.jpeg'),
  ('Product Strategy Circle', 'Deep dive into product management, user research, and strategic thinking with experienced product leaders.', 'Product & Strategy', 1200, 20, 0, 'coming_soon', '/lovable-uploads/hero-video-thumbnail.jpg'),
  ('Career Transition Lab', 'Navigate career changes with confidence. Get support, accountability, and proven strategies for successful transitions.', 'Career Development', 500, 35, 0, 'coming_soon', '/lovable-uploads/community-showcase-header.png');