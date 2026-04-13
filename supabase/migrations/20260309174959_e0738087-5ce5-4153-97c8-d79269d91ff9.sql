-- Add soft-delete columns to circles
ALTER TABLE public.circles
ADD COLUMN IF NOT EXISTS deleted_at timestamptz DEFAULT NULL,
ADD COLUMN IF NOT EXISTS deleted_by uuid DEFAULT NULL;

-- Create index for efficient queries excluding deleted circles
CREATE INDEX IF NOT EXISTS idx_circles_deleted_at ON public.circles (deleted_at) WHERE deleted_at IS NOT NULL;

-- Create function to permanently delete circles after 24 hours
CREATE OR REPLACE FUNCTION public.permanently_delete_expired_circles()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.circle_members
  WHERE circle_id IN (
    SELECT id FROM public.circles
    WHERE deleted_at IS NOT NULL
    AND deleted_at < now() - interval '24 hours'
  );

  DELETE FROM public.circles
  WHERE deleted_at IS NOT NULL
  AND deleted_at < now() - interval '24 hours';

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;