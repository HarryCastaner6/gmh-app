-- Delete mentor verification request for J. John Combs
DELETE FROM public.mentor_verification_requests WHERE user_id = '7ffb22fa-a68b-455f-bf21-fd974f656999';

-- Delete any related records
DELETE FROM public.circle_members WHERE user_id = '7ffb22fa-a68b-455f-bf21-fd974f656999';
DELETE FROM public.circle_subscriptions WHERE user_id = '7ffb22fa-a68b-455f-bf21-fd974f656999';
DELETE FROM public.circle_payments WHERE user_id = '7ffb22fa-a68b-455f-bf21-fd974f656999';
DELETE FROM public.affiliate_referrals WHERE referred_user_id = '7ffb22fa-a68b-455f-bf21-fd974f656999';

-- Delete the duplicate J. John Combs profile (keeping the founder)
DELETE FROM public.profiles WHERE id = '7ffb22fa-a68b-455f-bf21-fd974f656999';