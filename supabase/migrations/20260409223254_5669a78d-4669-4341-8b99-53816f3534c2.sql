CREATE TABLE public.mentor_testimonials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  title TEXT,
  text TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  is_approved BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.mentor_testimonials ENABLE ROW LEVEL SECURITY;

-- Anyone can view approved testimonials
CREATE POLICY "Anyone can view approved testimonials"
ON public.mentor_testimonials
FOR SELECT
USING (is_approved = true);

-- Admins can view all testimonials
CREATE POLICY "Admins can view all testimonials"
ON public.mentor_testimonials
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Authenticated users can create testimonials
CREATE POLICY "Users can create testimonials"
ON public.mentor_testimonials
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = author_id);

-- Users can update their own testimonials
CREATE POLICY "Users can update own testimonials"
ON public.mentor_testimonials
FOR UPDATE
TO authenticated
USING (auth.uid() = author_id);

-- Users can delete their own testimonials
CREATE POLICY "Users can delete own testimonials"
ON public.mentor_testimonials
FOR DELETE
TO authenticated
USING (auth.uid() = author_id);

-- Admins can manage all testimonials
CREATE POLICY "Admins can manage all testimonials"
ON public.mentor_testimonials
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Auto-update timestamp
CREATE TRIGGER update_mentor_testimonials_updated_at
BEFORE UPDATE ON public.mentor_testimonials
FOR EACH ROW
EXECUTE FUNCTION public.update_circles_updated_at();

CREATE INDEX idx_mentor_testimonials_mentor_id ON public.mentor_testimonials(mentor_id);
CREATE INDEX idx_mentor_testimonials_approved ON public.mentor_testimonials(is_approved, mentor_id);