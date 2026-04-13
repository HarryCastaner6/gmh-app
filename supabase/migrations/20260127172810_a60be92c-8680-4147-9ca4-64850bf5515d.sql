-- Add collaborative editing columns to news_posts
ALTER TABLE public.news_posts 
ADD COLUMN IF NOT EXISTS last_edited_by uuid REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS last_edited_at timestamp with time zone DEFAULT now(),
ADD COLUMN IF NOT EXISTS edit_status text DEFAULT 'draft' CHECK (edit_status IN ('draft', 'in_review', 'ready_to_publish'));

-- Create index for efficient draft queries
CREATE INDEX IF NOT EXISTS idx_news_posts_edit_status ON public.news_posts(edit_status);
CREATE INDEX IF NOT EXISTS idx_news_posts_is_published ON public.news_posts(is_published);

-- Update RLS policy to allow all admins to edit any draft
DROP POLICY IF EXISTS "Admins can manage news posts" ON public.news_posts;

CREATE POLICY "Admins can manage news posts"
ON public.news_posts
FOR ALL
TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

-- Create trigger to update last_edited fields
CREATE OR REPLACE FUNCTION public.update_news_post_edit_tracking()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.last_edited_by = auth.uid();
  NEW.last_edited_at = now();
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_news_edit_tracking ON public.news_posts;
CREATE TRIGGER update_news_edit_tracking
BEFORE UPDATE ON public.news_posts
FOR EACH ROW
EXECUTE FUNCTION public.update_news_post_edit_tracking();