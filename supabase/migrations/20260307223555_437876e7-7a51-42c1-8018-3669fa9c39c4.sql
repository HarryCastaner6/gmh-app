-- Auto-backup knowledge items on INSERT so they're preserved forever
CREATE OR REPLACE FUNCTION public.backup_knowledge_item_on_insert()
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
    NEW.id,
    NEW.title,
    NEW.content,
    NEW.content_type,
    NEW.file_path,
    NEW.url,
    NEW.tags,
    NEW.status,
    NEW.created_at,
    NEW.updated_at,
    NEW.created_by,
    NEW.user_id,
    'auto_insert',
    'Automatic backup on upload',
    NEW.created_by
  );
  RETURN NEW;
END;
$$;

-- Create trigger to backup on insert
DROP TRIGGER IF EXISTS backup_knowledge_on_insert ON public.lumina_knowledge_base;
CREATE TRIGGER backup_knowledge_on_insert
  AFTER INSERT ON public.lumina_knowledge_base
  FOR EACH ROW
  EXECUTE FUNCTION public.backup_knowledge_item_on_insert();