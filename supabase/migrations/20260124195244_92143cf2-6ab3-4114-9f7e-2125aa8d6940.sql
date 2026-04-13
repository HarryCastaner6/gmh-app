-- Create backup table for Lumina Knowledge Base documents
CREATE TABLE public.lumina_knowledge_base_backups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  original_id UUID NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  content_type TEXT NOT NULL,
  file_path TEXT,
  url TEXT,
  tags TEXT[] DEFAULT '{}',
  status TEXT NOT NULL,
  original_created_at TIMESTAMP WITH TIME ZONE NOT NULL,
  original_updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
  original_created_by UUID,
  original_user_id UUID,
  backup_type TEXT NOT NULL DEFAULT 'manual' CHECK (backup_type IN ('manual', 'automatic', 'pre_delete', 'scheduled')),
  backup_reason TEXT,
  backed_up_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  backed_up_by UUID REFERENCES auth.users(id),
  is_restored BOOLEAN DEFAULT false,
  restored_at TIMESTAMP WITH TIME ZONE,
  restored_by UUID REFERENCES auth.users(id)
);

-- Create indexes for efficient querying
CREATE INDEX idx_kb_backups_original_id ON lumina_knowledge_base_backups(original_id);
CREATE INDEX idx_kb_backups_backed_up_at ON lumina_knowledge_base_backups(backed_up_at DESC);
CREATE INDEX idx_kb_backups_backup_type ON lumina_knowledge_base_backups(backup_type);
CREATE INDEX idx_kb_backups_is_restored ON lumina_knowledge_base_backups(is_restored);

-- Enable RLS
ALTER TABLE public.lumina_knowledge_base_backups ENABLE ROW LEVEL SECURITY;

-- Only admins can view backups
CREATE POLICY "Admins can view all backups"
ON public.lumina_knowledge_base_backups
FOR SELECT
TO authenticated
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- Only admins can create backups
CREATE POLICY "Admins can create backups"
ON public.lumina_knowledge_base_backups
FOR INSERT
TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- Only admins can update backups (for restoration marking)
CREATE POLICY "Admins can update backups"
ON public.lumina_knowledge_base_backups
FOR UPDATE
TO authenticated
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- Create backup log table to track backup operations
CREATE TABLE public.lumina_backup_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  operation TEXT NOT NULL CHECK (operation IN ('backup', 'restore', 'scheduled_backup', 'cleanup')),
  items_processed INTEGER DEFAULT 0,
  items_succeeded INTEGER DEFAULT 0,
  items_failed INTEGER DEFAULT 0,
  error_details JSONB,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  initiated_by UUID REFERENCES auth.users(id),
  notes TEXT
);

-- Enable RLS on backup log
ALTER TABLE public.lumina_backup_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view backup logs
CREATE POLICY "Admins can view backup logs"
ON public.lumina_backup_log
FOR SELECT
TO authenticated
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- Only admins can insert backup logs
CREATE POLICY "Admins can insert backup logs"
ON public.lumina_backup_log
FOR INSERT
TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- Only admins can update backup logs
CREATE POLICY "Admins can update backup logs"
ON public.lumina_backup_log
FOR UPDATE
TO authenticated
USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- Create function to automatically backup a knowledge item before deletion
CREATE OR REPLACE FUNCTION public.backup_knowledge_item_before_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.lumina_knowledge_base_backups (
    original_id,
    title,
    content,
    content_type,
    file_path,
    url,
    tags,
    status,
    original_created_at,
    original_updated_at,
    original_created_by,
    original_user_id,
    backup_type,
    backup_reason,
    backed_up_by
  ) VALUES (
    OLD.id,
    OLD.title,
    OLD.content,
    OLD.content_type,
    OLD.file_path,
    OLD.url,
    OLD.tags,
    OLD.status,
    OLD.created_at,
    OLD.updated_at,
    OLD.created_by,
    OLD.user_id,
    'pre_delete',
    'Automatic backup before deletion',
    auth.uid()
  );
  
  RETURN OLD;
END;
$$;

-- Create trigger to backup before delete
CREATE TRIGGER backup_before_knowledge_delete
  BEFORE DELETE ON public.lumina_knowledge_base
  FOR EACH ROW
  EXECUTE FUNCTION public.backup_knowledge_item_before_delete();

-- Create function to backup all current knowledge items
CREATE OR REPLACE FUNCTION public.backup_all_knowledge_items(p_backup_reason TEXT DEFAULT 'Scheduled backup')
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  items_backed_up INTEGER := 0;
  log_id UUID;
BEGIN
  -- Create backup log entry
  INSERT INTO public.lumina_backup_log (operation, initiated_by, notes)
  VALUES ('scheduled_backup', auth.uid(), p_backup_reason)
  RETURNING id INTO log_id;
  
  -- Backup all active knowledge items
  INSERT INTO public.lumina_knowledge_base_backups (
    original_id,
    title,
    content,
    content_type,
    file_path,
    url,
    tags,
    status,
    original_created_at,
    original_updated_at,
    original_created_by,
    original_user_id,
    backup_type,
    backup_reason,
    backed_up_by
  )
  SELECT 
    id,
    title,
    content,
    content_type,
    file_path,
    url,
    tags,
    status,
    created_at,
    updated_at,
    created_by,
    user_id,
    'scheduled',
    p_backup_reason,
    auth.uid()
  FROM public.lumina_knowledge_base;
  
  GET DIAGNOSTICS items_backed_up = ROW_COUNT;
  
  -- Update log
  UPDATE public.lumina_backup_log
  SET 
    items_processed = items_backed_up,
    items_succeeded = items_backed_up,
    completed_at = now()
  WHERE id = log_id;
  
  RETURN items_backed_up;
END;
$$;

-- Create function to restore a backup item
CREATE OR REPLACE FUNCTION public.restore_knowledge_backup(p_backup_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  backup_record RECORD;
  new_id UUID;
  log_id UUID;
BEGIN
  -- Get the backup record
  SELECT * INTO backup_record
  FROM public.lumina_knowledge_base_backups
  WHERE id = p_backup_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Backup not found';
  END IF;
  
  -- Create log entry
  INSERT INTO public.lumina_backup_log (operation, items_processed, initiated_by, notes)
  VALUES ('restore', 1, auth.uid(), 'Restoring backup: ' || backup_record.title)
  RETURNING id INTO log_id;
  
  -- Insert the restored item
  INSERT INTO public.lumina_knowledge_base (
    title,
    content,
    content_type,
    file_path,
    url,
    tags,
    status,
    created_by,
    user_id
  ) VALUES (
    backup_record.title,
    backup_record.content,
    backup_record.content_type,
    backup_record.file_path,
    backup_record.url,
    backup_record.tags,
    'active',
    auth.uid(),
    auth.uid()
  )
  RETURNING id INTO new_id;
  
  -- Mark backup as restored
  UPDATE public.lumina_knowledge_base_backups
  SET 
    is_restored = true,
    restored_at = now(),
    restored_by = auth.uid()
  WHERE id = p_backup_id;
  
  -- Update log
  UPDATE public.lumina_backup_log
  SET 
    items_succeeded = 1,
    completed_at = now()
  WHERE id = log_id;
  
  RETURN new_id;
END;
$$;