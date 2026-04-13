-- Allow authenticated users to upload circle images to the documents bucket
CREATE POLICY "Circle guides can upload circle images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'documents'
  AND (storage.foldername(name))[1] = 'circle-images'
  AND auth.uid() IS NOT NULL
);

-- Allow anyone to view circle images (public bucket, but RLS still applies to SELECT)
CREATE POLICY "Anyone can view circle images"
ON storage.objects FOR SELECT
TO public
USING (
  bucket_id = 'documents'
  AND (storage.foldername(name))[1] = 'circle-images'
);

-- Allow authenticated users to update/replace their circle images
CREATE POLICY "Circle guides can update circle images"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'documents'
  AND (storage.foldername(name))[1] = 'circle-images'
)
WITH CHECK (
  bucket_id = 'documents'
  AND (storage.foldername(name))[1] = 'circle-images'
);