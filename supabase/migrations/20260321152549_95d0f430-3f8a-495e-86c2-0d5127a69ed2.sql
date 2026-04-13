-- Drop and recreate the check constraint to ensure it's in sync
ALTER TABLE public.lumina_knowledge_base_backups 
  DROP CONSTRAINT IF EXISTS lumina_knowledge_base_backups_backup_type_check;

ALTER TABLE public.lumina_knowledge_base_backups 
  ADD CONSTRAINT lumina_knowledge_base_backups_backup_type_check 
  CHECK (backup_type = ANY (ARRAY['manual', 'automatic', 'pre_delete', 'scheduled']));

-- Recreate the trigger function to ensure it's current
CREATE OR REPLACE FUNCTION public.backup_knowledge_item_on_insert()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
AS $function$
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
    'automatic',
    'Automatic backup on upload',
    NEW.created_by
  );
  RETURN NEW;
END;
$function$;

-- Ensure the trigger exists on the knowledge base table
DROP TRIGGER IF EXISTS backup_on_insert ON public.lumina_knowledge_base;
CREATE TRIGGER backup_on_insert
  AFTER INSERT ON public.lumina_knowledge_base
  FOR EACH ROW
  EXECUTE FUNCTION public.backup_knowledge_item_on_insert();