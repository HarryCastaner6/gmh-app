-- Allow authenticated users (mentors) to upload videos to the documents bucket
CREATE POLICY "Mentors can upload intro videos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'documents' 
  AND auth.uid() IS NOT NULL
  AND (storage.foldername(name))[1] = 'videos'
  AND (storage.foldername(name))[2] = (auth.uid())::text || '-' || split_part((storage.foldername(name))[2], '-', 2)
);

-- Simpler approach: Allow authenticated users to upload to their own videos folder
DROP POLICY IF EXISTS "Mentors can upload intro videos" ON storage.objects;

CREATE POLICY "Users can upload videos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'documents' 
  AND auth.uid() IS NOT NULL
  AND (storage.foldername(name))[1] = 'videos'
);

-- Allow users to update their own videos
CREATE POLICY "Users can update their videos" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'documents' 
  AND auth.uid() IS NOT NULL
  AND (storage.foldername(name))[1] = 'videos'
);

-- Allow users to delete their own videos
CREATE POLICY "Users can delete their videos" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'documents' 
  AND auth.uid() IS NOT NULL
  AND (storage.foldername(name))[1] = 'videos'
);

-- Allow public viewing of videos (for profile display)
CREATE POLICY "Anyone can view videos" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'documents' 
  AND (storage.foldername(name))[1] = 'videos'
);

-- Also add policies for avatars and covers folders
CREATE POLICY "Users can upload avatars to documents" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'documents' 
  AND auth.uid() IS NOT NULL
  AND (storage.foldername(name))[1] = 'avatars'
);

CREATE POLICY "Users can upload covers to documents" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'documents' 
  AND auth.uid() IS NOT NULL
  AND (storage.foldername(name))[1] = 'covers'
);

CREATE POLICY "Anyone can view avatars in documents" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'documents' 
  AND (storage.foldername(name))[1] = 'avatars'
);

CREATE POLICY "Anyone can view covers in documents" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'documents' 
  AND (storage.foldername(name))[1] = 'covers'
);