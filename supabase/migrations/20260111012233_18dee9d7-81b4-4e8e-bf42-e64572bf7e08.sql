-- First delete circle_members for duplicate accounts
DELETE FROM public.circle_members WHERE user_id IN (
  '7a720644-3197-42a4-ae82-0afcff63762b',
  '906b92e9-05b5-4949-930a-5ff457fa0a65',
  'c6ec58a1-344c-4269-a3b9-9f69991a8cc3'
);

-- Delete any other related records that might exist
DELETE FROM public.circle_subscriptions WHERE user_id IN (
  '7a720644-3197-42a4-ae82-0afcff63762b',
  '906b92e9-05b5-4949-930a-5ff457fa0a65',
  'c6ec58a1-344c-4269-a3b9-9f69991a8cc3'
);

DELETE FROM public.circle_payments WHERE user_id IN (
  '7a720644-3197-42a4-ae82-0afcff63762b',
  '906b92e9-05b5-4949-930a-5ff457fa0a65',
  'c6ec58a1-344c-4269-a3b9-9f69991a8cc3'
);

DELETE FROM public.affiliate_referrals WHERE referred_user_id IN (
  '7a720644-3197-42a4-ae82-0afcff63762b',
  '906b92e9-05b5-4949-930a-5ff457fa0a65',
  'c6ec58a1-344c-4269-a3b9-9f69991a8cc3'
);

-- Now delete the duplicate profiles
DELETE FROM public.profiles WHERE id IN (
  '7a720644-3197-42a4-ae82-0afcff63762b',  -- Sophia Erik duplicate
  '906b92e9-05b5-4949-930a-5ff457fa0a65',  -- Sophia Erik duplicate
  'c6ec58a1-344c-4269-a3b9-9f69991a8cc3'   -- Lori Falk duplicate
);