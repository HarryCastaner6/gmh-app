-- Add Mentor Webpage and Mentor Webpage Vanity URL features
INSERT INTO available_features (
  feature_key, 
  name, 
  description, 
  monthly_price_cents, 
  yearly_price_cents, 
  category, 
  is_active, 
  is_founding_member_included, 
  sort_order
) VALUES 
(
  'mentor_webpage',
  'Mentor Webpage',
  'Get your own professional mentor webpage to showcase your expertise, services, and testimonials. Perfect for building your personal brand.',
  900,
  9000,
  'branding',
  true,
  true,
  1
),
(
  'mentor_webpage_vanity_url',
  'Mentor Webpage Vanity URL',
  'Claim your custom vanity URL for your mentor webpage (e.g., findyourmentor.com/yourname). Stand out with a memorable, professional web address.',
  1500,
  15000,
  'branding',
  true,
  true,
  2
)
ON CONFLICT (feature_key) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  monthly_price_cents = EXCLUDED.monthly_price_cents,
  yearly_price_cents = EXCLUDED.yearly_price_cents,
  category = EXCLUDED.category,
  is_active = EXCLUDED.is_active,
  is_founding_member_included = EXCLUDED.is_founding_member_included,
  sort_order = EXCLUDED.sort_order;