
-- Create storage bucket for circle learning materials
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'circle-library',
  'circle-library',
  true,
  20971520, -- 20MB
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'audio/mpeg', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
) ON CONFLICT (id) DO NOTHING;

-- RLS: Circle guides can upload files
CREATE POLICY "Circle guides can upload library files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'circle-library'
  AND EXISTS (
    SELECT 1 FROM public.circles
    WHERE circles.guide_id = auth.uid()
    AND circles.id::text = (storage.foldername(name))[1]
  )
);

-- RLS: Circle guides can update their files
CREATE POLICY "Circle guides can update library files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'circle-library'
  AND EXISTS (
    SELECT 1 FROM public.circles
    WHERE circles.guide_id = auth.uid()
    AND circles.id::text = (storage.foldername(name))[1]
  )
);

-- RLS: Circle guides can delete their files
CREATE POLICY "Circle guides can delete library files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'circle-library'
  AND EXISTS (
    SELECT 1 FROM public.circles
    WHERE circles.guide_id = auth.uid()
    AND circles.id::text = (storage.foldername(name))[1]
  )
);

-- RLS: Anyone can read (public bucket for members to access content)
CREATE POLICY "Anyone can read circle library files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'circle-library');
