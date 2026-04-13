-- Remove the rigid type check constraint since we now use dynamic categories
ALTER TABLE public.news_posts DROP CONSTRAINT IF EXISTS news_posts_type_check;

-- Add a comment explaining the change
COMMENT ON COLUMN public.news_posts.type IS 'Category type - now supports dynamic categories from news_categories table';