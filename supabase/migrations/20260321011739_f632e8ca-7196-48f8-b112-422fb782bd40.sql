ALTER TABLE public.circles ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;
CREATE INDEX IF NOT EXISTS idx_circles_slug ON public.circles(slug) WHERE slug IS NOT NULL;