-- Step 1: Drop the old constraint
ALTER TABLE circles DROP CONSTRAINT IF EXISTS circles_tier_check;

-- Step 2: Update all circles to valid tier values
UPDATE circles SET tier = 'community' WHERE tier = 'growth';
UPDATE circles SET tier = 'community' WHERE tier = 'broadcast';
UPDATE circles SET tier = 'pro' WHERE tier = 'leadership';
UPDATE circles SET tier = 'scale' WHERE tier = 'mastermind';
UPDATE circles SET tier = 'community' WHERE tier IS NULL OR tier NOT IN ('community', 'pro', 'scale');

-- Step 3: Add new constraint with correct tier values
ALTER TABLE circles ADD CONSTRAINT circles_tier_check 
  CHECK (tier = ANY (ARRAY['community'::text, 'pro'::text, 'scale'::text]));