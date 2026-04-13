-- Remove Sophia from founding members (one-time data operation)
-- This only updates the founding member flag; her profile, account, and other data remain intact.

UPDATE public.profiles
SET is_founding_member = false
WHERE id = '6ba0aa1a-a4ec-4e80-85f3-26a8b3a20100'
  AND email = 'sophia@findyourmentor.com';

-- Remove her from the Founding Members Circle
DELETE FROM public.circle_members
WHERE user_id = '6ba0aa1a-a4ec-4e80-85f3-26a8b3a20100'
  AND circle_id = '8e7d232d-832a-425b-aeaa-73f4b56fdd41';
