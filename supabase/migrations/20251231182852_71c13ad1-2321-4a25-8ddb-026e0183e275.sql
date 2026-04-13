-- Delete old tier plans
DELETE FROM plan_limits WHERE plan_id IN ('broadcast', 'growth', 'leadership', 'mastermind');

-- Insert new 3-tier pricing structure
INSERT INTO plan_limits (
  plan_id, plan_name, price_cents, billing_period,
  max_members_per_circle, max_circles_per_mentor,
  circle_mode, ai_level,
  max_ai_calls_per_day, max_ai_calls_per_user,
  message_rate_limit_per_minute, notification_policy,
  max_image_size_mb, allow_member_posts, allow_member_images, allow_native_video,
  description, features
) VALUES
-- Community (Free) - Full community mode, basic Lumina AI
(
  'community', 'Community', 0, 'monthly',
  50, 1,
  'COMMUNITY', 'AI_BASIC',
  10, 5,
  15, 'batched',
  5, true, true, false,
  'Start your first circle free. Full community mode with basic Lumina AI assistance.',
  '{"summaries": "basic", "crossCircle": false, "patternTracking": "light", "proactiveRecommendations": false}'::jsonb
),
-- Pro ($39/month) - Full CircleBrain, advanced analytics
(
  'pro', 'Pro', 3900, 'monthly',
  200, 1,
  'COMMUNITY', 'FULL_CIRCLEBRAIN',
  50, 25,
  30, 'realtime',
  10, true, true, false,
  'Full CircleBrain AI, advanced analytics, priority discovery, and vanity URL.',
  '{"summaries": "unlimited", "crossCircle": "limited", "patternTracking": "enhanced", "proactiveRecommendations": true, "contentShaping": true, "advancedAnalytics": true}'::jsonb
),
-- Scale ($99/month) - Multiple circles, council members, API access
(
  'scale', 'Scale', 9900, 'monthly',
  500, 5,
  'COMMUNITY', 'FULL_CIRCLEBRAIN',
  150, 50,
  60, 'realtime',
  20, true, true, true,
  'Up to 5 circles, council members, cross-circle insights, API access, and white-glove onboarding.',
  '{"summaries": "unlimited", "crossCircle": "full", "patternTracking": "deep", "proactiveRecommendations": true, "contentShaping": true, "engagementClustering": true, "advancedAnalytics": true, "apiAccess": true, "councilMembers": true}'::jsonb
);