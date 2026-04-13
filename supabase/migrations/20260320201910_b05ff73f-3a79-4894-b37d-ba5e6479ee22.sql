
CREATE TABLE public.mentor_website_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  intention_statement text,
  about_me text,
  who_i_work_with text,
  what_to_expect text,
  framework_title text,
  framework_description text,
  framework_pillars jsonb DEFAULT '[]'::jsonb,
  services jsonb DEFAULT '[]'::jsonb,
  testimonials jsonb DEFAULT '[]'::jsonb,
  banner_image text,
  intro_video_url text,
  intro_video_thumbnail text,
  linkedin_url text,
  instagram_url text,
  facebook_url text,
  youtube_url text,
  expertise_areas text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.mentor_website_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Mentors can view their own website content"
  ON public.mentor_website_content FOR SELECT
  TO authenticated
  USING (mentor_id = auth.uid());

CREATE POLICY "Mentors can insert their own website content"
  ON public.mentor_website_content FOR INSERT
  TO authenticated
  WITH CHECK (mentor_id = auth.uid());

CREATE POLICY "Mentors can update their own website content"
  ON public.mentor_website_content FOR UPDATE
  TO authenticated
  USING (mentor_id = auth.uid());

CREATE POLICY "Public can view website content"
  ON public.mentor_website_content FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can view any website content"
  ON public.mentor_website_content FOR SELECT
  TO authenticated
  USING (true);
