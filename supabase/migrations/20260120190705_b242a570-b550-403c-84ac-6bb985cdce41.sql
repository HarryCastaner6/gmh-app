-- Create news_posts table for platform news and updates
CREATE TABLE public.news_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  type TEXT NOT NULL CHECK (type IN ('Product Update', 'Press Release', 'Event', 'Design Update', 'Platform Insight')),
  summary TEXT,
  body TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  featured_image TEXT,
  author_id UUID REFERENCES public.profiles(id),
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for faster slug lookups
CREATE INDEX idx_news_posts_slug ON public.news_posts(slug);
CREATE INDEX idx_news_posts_date ON public.news_posts(date DESC);
CREATE INDEX idx_news_posts_type ON public.news_posts(type);
CREATE INDEX idx_news_posts_published ON public.news_posts(is_published);

-- Enable RLS
ALTER TABLE public.news_posts ENABLE ROW LEVEL SECURITY;

-- Everyone can read published news posts
CREATE POLICY "Anyone can read published news posts"
ON public.news_posts
FOR SELECT
USING (is_published = true);

-- Admins can view all news posts (including drafts)
CREATE POLICY "Admins can view all news posts"
ON public.news_posts
FOR SELECT
USING (public.is_admin());

-- Admins can create news posts
CREATE POLICY "Admins can create news posts"
ON public.news_posts
FOR INSERT
WITH CHECK (public.is_admin());

-- Admins can update news posts
CREATE POLICY "Admins can update news posts"
ON public.news_posts
FOR UPDATE
USING (public.is_admin());

-- Admins can delete news posts
CREATE POLICY "Admins can delete news posts"
ON public.news_posts
FOR DELETE
USING (public.is_admin());

-- Add updated_at trigger
CREATE TRIGGER update_news_posts_updated_at
BEFORE UPDATE ON public.news_posts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert seed data with placeholder news posts
INSERT INTO public.news_posts (title, slug, date, type, summary, body, tags, is_published) VALUES
(
  'Introducing Our New Hero Section Experience',
  'hero-section-update-2026',
  '2026-01-19',
  'Design Update',
  'We''ve completely redesigned the homepage hero section to better communicate FindYourMentor''s mission as the world''s first ethically intelligent knowledge exchange platform.',
  E'## A Fresh Start for FindYourMentor\n\nWe''re excited to announce a major update to our homepage hero section. This redesign represents a fundamental shift in how we communicate our platform''s unique value proposition.\n\n### What''s Changed?\n\n- **Condensed Messaging**: We''ve streamlined our copy to be more impactful and less cluttered\n- **Visual Clarity**: The new design removes unnecessary elements while emphasizing what matters most\n- **Ethical Intelligence Focus**: Our commitment to being the world''s first ethically intelligent knowledge exchange platform is now front and center\n\n### Why This Matters\n\nFirst impressions count. Our hero section is often the first thing visitors see, and we wanted it to immediately convey the transformative power of meaningful mentorship connections.\n\nThe updated hero maintains our premium aesthetic while being more accessible and engaging for new visitors.\n\n### What''s Next\n\nThis update is part of our ongoing commitment to refining the user experience. Stay tuned for more updates as we continue to evolve the platform.',
  ARRAY['design', 'homepage', 'ux'],
  true
),
(
  'Meet the New Lumina AI: A More Intuitive Experience',
  'lumina-ai-icon-redesign-2026',
  '2026-01-19',
  'Product Update',
  'We''ve redesigned the Lumina AI interface with a new icon and improved accessibility, making our AI assistant more approachable and easier to use.',
  E'## Lumina Gets a Makeover\n\nLumina, our AI-powered assistant, has received a significant update to improve both aesthetics and usability.\n\n### The New Icon\n\nAfter extensive discussion, we''ve moved to a more neutral, universally appealing icon design. Our goal was to create something that:\n\n- Feels welcoming and approachable\n- Represents intelligence without feeling cold or robotic\n- Works beautifully across all screen sizes and contexts\n\n### Improved Placement\n\nWe''ve also reconsidered where Lumina appears in the interface. The AI button is now more prominently placed, making it easier for users to access intelligent assistance whenever they need it.\n\n### What Lumina Can Do\n\nAs a reminder, Lumina can help you:\n\n- Find the perfect mentor match based on your goals\n- Navigate the platform and discover features\n- Get personalized recommendations for circles and events\n- Answer questions about mentorship best practices\n\n### Your Feedback Matters\n\nWe''d love to hear what you think of the new Lumina experience. Use the feedback widget to share your thoughts!',
  ARRAY['lumina', 'ai', 'design', 'ux'],
  true
),
(
  'Navigation & Content Structure Improvements',
  'navigation-improvements-2026',
  '2026-01-18',
  'Product Update',
  'We''ve reorganized the platform navigation to make discovering mentors, circles, and tools more intuitive than ever.',
  E'## Finding Your Way, Made Simple\n\nNavigation is the backbone of any platform, and we''ve made significant improvements to how you explore FindYourMentor.\n\n### New Structure\n\nOur updated navigation now includes:\n\n- **Explore**: Browse Members, Circles, and Mentor Events all in one place\n- **Tools**: Access AI Matching, Resource Library, and Templates\n- **About FYM**: Learn about our mission, team, and partnership opportunities\n- **News**: You''re here! Stay updated on platform developments\n- **Help**: Get support when you need it\n\n### Why We Made These Changes\n\nUser feedback indicated that our previous structure could be confusing. We heard concerns about:\n\n- Difficulty finding specific features\n- Unclear distinctions between similar sections\n- "Page not found" experiences when navigating\n\nWe''ve addressed all of these issues with the new layout.\n\n### Smoother Experience\n\nEvery navigation item now leads to a properly designed destination. No more dead ends, no more confusion—just a smooth journey to whatever you''re looking for.\n\n### Explore the New Navigation\n\nTake a moment to explore the updated menu. We think you''ll find everything exactly where you expect it to be.',
  ARRAY['navigation', 'ux', 'platform'],
  true
),
(
  'Profile & Circles Layout Refresh',
  'profile-circles-redesign-2026',
  '2026-01-17',
  'Design Update',
  'Mentor profiles and Circle pages have been completely redesigned with improved visual balance and better information hierarchy.',
  E'## Beautiful Profiles, Powerful Circles\n\nWe''ve undertaken a comprehensive redesign of two core platform experiences: mentor profiles and circles.\n\n### Profile Card Updates\n\nThe mentor profile cards have been refined with:\n\n- **Cleaner Layout**: Removed cluttered elements for a more focused presentation\n- **Centered Design**: Profile images and key information are now properly centered\n- **Optimized Typography**: Name fonts have been adjusted for better readability\n- **Professional Aesthetic**: Every card now feels polished and premium\n\n### Circles Page Redesign\n\nThe Circles browsing experience has been rebuilt from the ground up:\n\n- **Visual Balance**: Cards are now evenly spaced and properly aligned\n- **Better Information Display**: Key details like member count and pricing are immediately visible\n- **Improved Filtering**: Find the right circle faster with enhanced search and filters\n- **Responsive Design**: Beautiful on desktop, tablet, and mobile\n\n### The Philosophy Behind the Changes\n\nWe wanted to avoid what we call the "basket effect"—too many different styles crowded together. The new designs are cohesive, clean, and consistent.\n\n### See It in Action\n\nVisit the [Browse Members](/campus) or [Circles](/circles) pages to experience the new designs yourself.',
  ARRAY['profiles', 'circles', 'design', 'ux'],
  true
),
(
  'Building a More Organized Platform: Collaboration Updates',
  'collaboration-tools-update-2026',
  '2026-01-16',
  'Platform Insight',
  'Behind the scenes, we''re implementing new collaboration tools and processes to accelerate platform development and ensure quality.',
  E'## Growing Together\n\nAs FindYourMentor grows, so does our commitment to building a scalable, well-organized platform. Today we''re sharing some insights into how we''re improving our internal processes.\n\n### Task Board Implementation\n\nWe''ve implemented a comprehensive task board system that allows us to:\n\n- Track feature development from idea to deployment\n- Prioritize based on user feedback and platform needs\n- Collaborate effectively across our growing team\n- Maintain transparency in our development process\n\n### Expanding Our Team\n\nWe''re excited to welcome new collaborators to the FindYourMentor family. Our expanding team brings fresh perspectives and expertise to accelerate platform development.\n\n### Brand Assets Organization\n\nWe''ve created a dedicated brand assets repository including:\n\n- Color palette specifications\n- Logo variants and usage guidelines\n- Typography standards\n- Design component library\n\nThis ensures consistency across all platform touchpoints.\n\n### What This Means for You\n\nThese internal improvements translate to:\n\n- Faster feature rollouts\n- More consistent user experience\n- Better response to user feedback\n- Higher quality updates\n\n### Stay Tuned\n\nWe''ll continue sharing platform insights as we grow. Your journey with FindYourMentor is just beginning, and we''re building the infrastructure to support it every step of the way.',
  ARRAY['collaboration', 'team', 'platform', 'internal'],
  true
);