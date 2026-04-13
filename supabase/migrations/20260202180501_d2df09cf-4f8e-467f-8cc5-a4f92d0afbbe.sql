-- Deactivate Kyle Pernell from the founders table so he no longer appears in the directory
UPDATE public.founders 
SET is_active = false, updated_at = NOW()
WHERE name = 'Kyle Pernell';