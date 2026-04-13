-- Fix circle-library storage RLS to reference the uploaded object path, not circles.name
-- Using an explicit outer table reference avoids the correlated-subquery name shadowing bug.

DROP POLICY IF EXISTS "Circle guides can upload library files" ON storage.objects;
CREATE POLICY "Circle guides can upload library files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'circle-library'
  AND EXISTS (
    SELECT 1
    FROM public.circles
    WHERE circles.guide_id = auth.uid()
      AND circles.id::text = (storage.foldername(storage.objects.name))[1]
  )
);

DROP POLICY IF EXISTS "Circle guides can update library files" ON storage.objects;
CREATE POLICY "Circle guides can update library files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'circle-library'
  AND EXISTS (
    SELECT 1
    FROM public.circles
    WHERE circles.guide_id = auth.uid()
      AND circles.id::text = (storage.foldername(storage.objects.name))[1]
  )
)
WITH CHECK (
  bucket_id = 'circle-library'
  AND EXISTS (
    SELECT 1
    FROM public.circles
    WHERE circles.guide_id = auth.uid()
      AND circles.id::text = (storage.foldername(storage.objects.name))[1]
  )
);

DROP POLICY IF EXISTS "Circle guides can delete library files" ON storage.objects;
CREATE POLICY "Circle guides can delete library files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'circle-library'
  AND EXISTS (
    SELECT 1
    FROM public.circles
    WHERE circles.guide_id = auth.uid()
      AND circles.id::text = (storage.foldername(storage.objects.name))[1]
  )
);