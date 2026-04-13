-- Manually assign Maria Kolesnikoff as a referral under Julie Parker
INSERT INTO affiliate_referrals (
  referrer_email,
  referral_code,
  referred_user_id,
  status,
  converted_at,
  conversion_value_cents,
  created_at
)
SELECT 
  'parker1605@gmail.com',
  'parker1605018a',
  'd0e5a3cc-33c8-46d3-9bb6-13c856d0dbed',
  'converted',
  NOW(),
  59700,
  p.created_at
FROM profiles p
WHERE p.id = 'd0e5a3cc-33c8-46d3-9bb6-13c856d0dbed'
ON CONFLICT DO NOTHING;