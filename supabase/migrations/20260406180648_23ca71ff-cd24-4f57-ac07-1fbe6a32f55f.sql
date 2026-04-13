
-- Add role identity columns to mentor_contact_messages for future-proofing
-- These lock the profile type at thread creation time
ALTER TABLE public.mentor_contact_messages 
  ADD COLUMN IF NOT EXISTS sender_profile_type text DEFAULT 'finder',
  ADD COLUMN IF NOT EXISTS receiver_profile_type text DEFAULT 'mentor';

-- Backfill existing root messages: sender is finder, mentor_id is mentor
UPDATE public.mentor_contact_messages 
SET sender_profile_type = 'finder', receiver_profile_type = 'mentor'
WHERE reply_to_id IS NULL;

-- Backfill replies: inherit from root message context
UPDATE public.mentor_contact_messages r
SET sender_profile_type = CASE 
    WHEN r.sender_id = root.sender_id THEN 'finder'
    ELSE 'mentor'
  END,
  receiver_profile_type = CASE 
    WHEN r.sender_id = root.sender_id THEN 'mentor'
    ELSE 'finder'
  END
FROM public.mentor_contact_messages root
WHERE r.reply_to_id = root.id;
