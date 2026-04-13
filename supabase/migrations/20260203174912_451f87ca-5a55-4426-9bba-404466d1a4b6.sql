-- Update plan_limits to new 3-tier system: Community (Free), Starter ($7/mo), Pro ($97/mo)

-- First, update the existing 'pro' tier to correct values
UPDATE plan_limits 
SET 
  price_cents = 9700,
  max_members_per_circle = 500,
  max_circles_per_mentor = 5,
  ai_level = 'FULL_CIRCLEBRAIN',
  max_ai_calls_per_day = 100,
  max_ai_calls_per_user = 50,
  message_rate_limit_per_minute = 45,
  notification_policy = 'realtime',
  max_image_size_mb = 25,
  allow_native_video = true,
  description = 'Full CircleBrain AI, advanced analytics, priority discovery, and vanity URL.',
  features = '{"summaries": "unlimited", "crossCircle": "full", "patternTracking": "deep", "proactiveRecommendations": true, "contentShaping": true, "advancedAnalytics": true, "apiAccess": true, "councilMembers": true}'::jsonb
WHERE plan_id = 'pro';

-- Delete the old scale tier if it exists
DELETE FROM plan_limits WHERE plan_id = 'scale';

-- Insert the new starter tier
INSERT INTO plan_limits (
  plan_id,
  plan_name,
  price_cents,
  billing_period,
  max_members_per_circle,
  max_circles_per_mentor,
  circle_mode,
  ai_level,
  max_ai_calls_per_day,
  max_ai_calls_per_user,
  message_rate_limit_per_minute,
  notification_policy,
  max_image_size_mb,
  allow_member_posts,
  allow_member_images,
  allow_native_video,
  description,
  features
) VALUES (
  'starter',
  'Starter',
  700,
  'monthly',
  100,
  2,
  'COMMUNITY',
  'AI_ENHANCED',
  25,
  15,
  25,
  'batched',
  10,
  true,
  true,
  false,
  'Perfect for growing communities. Enhanced AI and more member capacity.',
  '{"summaries": "rich", "crossCircle": false, "patternTracking": "light", "proactiveRecommendations": false}'::jsonb
) ON CONFLICT (plan_id) DO UPDATE SET
  plan_name = EXCLUDED.plan_name,
  price_cents = EXCLUDED.price_cents,
  billing_period = EXCLUDED.billing_period,
  max_members_per_circle = EXCLUDED.max_members_per_circle,
  max_circles_per_mentor = EXCLUDED.max_circles_per_mentor,
  circle_mode = EXCLUDED.circle_mode,
  ai_level = EXCLUDED.ai_level,
  max_ai_calls_per_day = EXCLUDED.max_ai_calls_per_day,
  max_ai_calls_per_user = EXCLUDED.max_ai_calls_per_user,
  message_rate_limit_per_minute = EXCLUDED.message_rate_limit_per_minute,
  notification_policy = EXCLUDED.notification_policy,
  max_image_size_mb = EXCLUDED.max_image_size_mb,
  allow_member_posts = EXCLUDED.allow_member_posts,
  allow_member_images = EXCLUDED.allow_member_images,
  allow_native_video = EXCLUDED.allow_native_video,
  description = EXCLUDED.description,
  features = EXCLUDED.features;

-- Update circles table tier constraint to include 'starter'
ALTER TABLE circles DROP CONSTRAINT IF EXISTS circles_tier_check;
ALTER TABLE circles ADD CONSTRAINT circles_tier_check 
  CHECK (tier IS NULL OR tier IN ('community', 'starter', 'pro'));

-- Migrate any existing 'scale' circles to 'pro'
UPDATE circles SET tier = 'pro' WHERE tier = 'scale';