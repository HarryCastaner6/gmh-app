-- Add assigned_to_user_id column for @-mention functionality in Ask
ALTER TABLE public.circle_questions 
ADD COLUMN IF NOT EXISTS assigned_to_user_id uuid REFERENCES auth.users(id);

-- Add index for faster lookups of questions assigned to a user
CREATE INDEX IF NOT EXISTS idx_circle_questions_assigned_to 
ON public.circle_questions(assigned_to_user_id) 
WHERE assigned_to_user_id IS NOT NULL;

-- Add index for faster lookups of unread questions per user per circle
CREATE INDEX IF NOT EXISTS idx_circle_questions_circle_assigned_status 
ON public.circle_questions(circle_id, assigned_to_user_id, status);