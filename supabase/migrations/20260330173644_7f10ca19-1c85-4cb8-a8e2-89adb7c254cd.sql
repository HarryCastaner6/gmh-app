-- Fix broken storage policy for circle-library uploads
-- The policy incorrectly references circles.name instead of the storage object name

DROP POLICY IF EXISTS "Circle guides can upload library files" ON storage.objects;

CREATE POLICY "Circle guides can upload library files"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'circle-library'
  AND EXISTS (
    SELECT 1 FROM public.circles
    WHERE circles.guide_id = auth.uid()
      AND circles.id::text = (storage.foldername(name))[1]
  )
);

-- Also fix the UPDATE and DELETE policies with the same bug
DROP POLICY IF EXISTS "Circle guides can update library files" ON storage.objects;

CREATE POLICY "Circle guides can update library files"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'circle-library'
  AND EXISTS (
    SELECT 1 FROM public.circles
    WHERE circles.guide_id = auth.uid()
      AND circles.id::text = (storage.foldername(name))[1]
  )
);

DROP POLICY IF EXISTS "Circle guides can delete library files" ON storage.objects;

CREATE POLICY "Circle guides can delete library files"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'circle-library'
  AND EXISTS (
    SELECT 1 FROM public.circles
    WHERE circles.guide_id = auth.uid()
      AND circles.id::text = (storage.foldername(name))[1]
  )
);