-- Update transaction fee percentages for existing users
-- Starter plan: 9% fee (was incorrectly 2.7%)
-- Pro plan: 2.7% fee (was incorrectly 9%)

UPDATE profiles
SET transaction_fee_percentage = 9.0
WHERE subscription_plan = 'starter';

UPDATE profiles
SET transaction_fee_percentage = 2.7
WHERE subscription_plan = 'pro';

-- Note: Founding members already have 0% fee, free users have default 9.0%