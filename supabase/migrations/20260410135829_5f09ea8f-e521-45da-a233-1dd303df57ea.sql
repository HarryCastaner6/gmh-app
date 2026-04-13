-- Soft-delete the Founding Members Circle
UPDATE public.circles
SET is_active = false, deleted_at = now()
WHERE id = 'dda8d36f-ca54-4ddb-8e37-fda63c557a04';

-- Remove auto-enrollment trigger
DROP TRIGGER IF EXISTS auto_enroll_founding_member_trigger ON public.profiles;

-- Remove the functions that auto-create/enroll founding members circle
DROP FUNCTION IF EXISTS public.auto_enroll_new_founding_member() CASCADE;
DROP FUNCTION IF EXISTS public.auto_enroll_founding_members() CASCADE;
DROP FUNCTION IF EXISTS public.create_founding_members_circle() CASCADE;