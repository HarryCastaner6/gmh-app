-- Delete Sophia Erik account (sophia@findyourmentor.com) and all related data
-- User ID: ff156976-c3a8-4dfc-9323-3899b6dbf1f6

-- Delete notification preferences
DELETE FROM notification_preferences WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';

-- Delete circle memberships (if any)
DELETE FROM circle_members WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';

-- Delete mentor verification requests (if any)
DELETE FROM mentor_verification_requests WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';

-- Delete user interests (if any)
DELETE FROM user_interests WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';

-- Delete any affiliate referrals
DELETE FROM affiliate_referrals WHERE referred_user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';

-- Delete any user notifications
DELETE FROM user_notifications WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';

-- Delete any user roles
DELETE FROM user_roles WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';

-- Delete the profile
DELETE FROM profiles WHERE id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';