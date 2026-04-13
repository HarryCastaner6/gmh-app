-- Fix Harry Castaner's founder image to use the correct file
UPDATE public.founders 
SET image_url = '/lovable-uploads/harry-cofounder.jpg'
WHERE id = '9e1247e3-a5b5-432a-acac-f52be2de4fea';

-- Update team_members to reassign added_by to Sophia Erik
UPDATE public.team_members 
SET added_by = 'db548962-80b9-4d96-be2f-670233c2f622'
WHERE added_by = '47aedf61-3536-4c9e-9445-d04672d998ef';

-- Delete Harry's own team_member entry
DELETE FROM public.team_members WHERE user_id = '47aedf61-3536-4c9e-9445-d04672d998ef';

-- Delete other related records
DELETE FROM public.mentor_verification_requests WHERE user_id = '47aedf61-3536-4c9e-9445-d04672d998ef';
DELETE FROM public.circle_members WHERE user_id = '47aedf61-3536-4c9e-9445-d04672d998ef';
DELETE FROM public.circle_subscriptions WHERE user_id = '47aedf61-3536-4c9e-9445-d04672d998ef';
DELETE FROM public.circle_payments WHERE user_id = '47aedf61-3536-4c9e-9445-d04672d998ef';
DELETE FROM public.affiliate_referrals WHERE referred_user_id = '47aedf61-3536-4c9e-9445-d04672d998ef';

-- Reassign Founding Members Circle to Sophia Erik
UPDATE public.circles 
SET guide_id = 'db548962-80b9-4d96-be2f-670233c2f622'
WHERE guide_id = '47aedf61-3536-4c9e-9445-d04672d998ef';

-- Unlink founder from the profile before deleting
UPDATE public.founders
SET user_id = NULL
WHERE user_id = '47aedf61-3536-4c9e-9445-d04672d998ef';

-- Now delete Harry from profiles
DELETE FROM public.profiles WHERE id = '47aedf61-3536-4c9e-9445-d04672d998ef';