-- Add can_manage_settings permission to council permissions table
ALTER TABLE public.circle_council_permissions 
ADD COLUMN IF NOT EXISTS can_manage_settings boolean DEFAULT false;