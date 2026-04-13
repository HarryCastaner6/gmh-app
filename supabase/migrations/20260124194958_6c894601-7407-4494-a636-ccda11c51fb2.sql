-- Create storage bucket for Lumina AI knowledge documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('lumina-knowledge', 'lumina-knowledge', false)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for Lumina knowledge storage
CREATE POLICY "Admins can upload lumina knowledge documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'lumina-knowledge' AND
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

CREATE POLICY "Admins can view lumina knowledge documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'lumina-knowledge' AND
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

CREATE POLICY "Admins can delete lumina knowledge documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'lumina-knowledge' AND
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

CREATE POLICY "Admins can update lumina knowledge documents"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'lumina-knowledge' AND
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Add indexes to lumina_knowledge_base for better query performance
CREATE INDEX IF NOT EXISTS idx_lumina_kb_status ON lumina_knowledge_base(status);
CREATE INDEX IF NOT EXISTS idx_lumina_kb_content_type ON lumina_knowledge_base(content_type);
CREATE INDEX IF NOT EXISTS idx_lumina_kb_created_at ON lumina_knowledge_base(created_at DESC);