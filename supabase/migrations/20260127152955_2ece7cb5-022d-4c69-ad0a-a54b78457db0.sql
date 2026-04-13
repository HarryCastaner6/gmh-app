-- Update Mentor Webpage with Stripe price ID (existing product)
UPDATE available_features 
SET 
  stripe_monthly_price_id = 'price_1SsuA7HV1XqavKa519td2ErU',
  description = 'Get your own professional mentor webpage to showcase your expertise, services, and testimonials. Perfect for building your personal brand.',
  updated_at = now()
WHERE feature_key = 'mentor_webpage';

-- Update Mentor Webpage Vanity URL with Stripe price ID (yearly)
UPDATE available_features 
SET 
  stripe_yearly_price_id = 'price_1SuECxHV1XqavKa5uAEKapqx',
  monthly_price_cents = 1500, -- Show as yearly ($15/year)
  yearly_price_cents = 1500,
  description = 'Claim your custom vanity URL for your mentor webpage (e.g., findyourmentor.com/yourname). Stand out with a memorable, professional web address.',
  updated_at = now()
WHERE feature_key = 'mentor_webpage_vanity_url';