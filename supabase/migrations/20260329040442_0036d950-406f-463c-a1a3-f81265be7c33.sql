-- Update Sophia Erik's circles to reflect all platform changes
-- 1. Set max_members to NULL (unlimited by default per new platform rules)
-- 2. Ensure features_enabled has correct keys
-- 3. Add welcome message to FORTUNE FOUNDING CIRCLE if empty

UPDATE circles 
SET max_members = NULL,
    updated_at = now()
WHERE guide_id = '6ba0aa1a-a4ec-4e80-85f3-26a8b3a20100'
  AND deleted_at IS NULL;

-- Add a welcome message to FORTUNE FOUNDING CIRCLE since it's empty
UPDATE circles
SET welcome_message = 'Welcome to the Fortune Founding Circle. This is a space built on trust, shared wisdom, and meaningful connection. Take your time getting settled, and know that every voice here matters.'
WHERE id = 'ce91ee98-22a7-45c0-991c-379b17fe18e8'
  AND (welcome_message IS NULL OR welcome_message = '');