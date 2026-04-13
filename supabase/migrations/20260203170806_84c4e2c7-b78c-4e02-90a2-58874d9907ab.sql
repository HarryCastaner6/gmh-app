-- Update circle plan limits to correct pricing
-- Pro tier: $97/month, 500 members, Full CircleBrain AI
UPDATE plan_limits 
SET 
  price_cents = 9700,
  max_members_per_circle = 500,
  max_circles_per_mentor = 3,
  description = 'Full CircleBrain AI, advanced analytics, priority discovery, and vanity URL.'
WHERE plan_id = 'pro';

-- Scale tier: $297/month, 2000 members, Full CircleBrain AI
UPDATE plan_limits 
SET 
  price_cents = 29700,
  max_members_per_circle = 2000,
  max_circles_per_mentor = 10,
  description = 'Up to 10 circles, council members, cross-circle insights, API access, and white-glove onboarding.'
WHERE plan_id = 'scale';