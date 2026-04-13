-- Create news categories table for custom categories
CREATE TABLE public.news_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  color text DEFAULT '#6366f1',
  is_default boolean DEFAULT false,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.news_categories ENABLE ROW LEVEL SECURITY;

-- Anyone can read categories
CREATE POLICY "Anyone can read news categories"
ON public.news_categories FOR SELECT
TO authenticated USING (true);

-- Admins can manage categories
CREATE POLICY "Admins can manage news categories"
ON public.news_categories FOR ALL
TO authenticated USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

-- Insert default categories
INSERT INTO public.news_categories (name, slug, is_default) VALUES
('Product Update', 'product-update', true),
('Press Release', 'press-release', true),
('Event', 'event', true),
('Design Update', 'design-update', true),
('Platform Insight', 'platform-insight', true);

-- Add trigger for updated_at
CREATE TRIGGER update_news_categories_updated_at
BEFORE UPDATE ON public.news_categories
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();