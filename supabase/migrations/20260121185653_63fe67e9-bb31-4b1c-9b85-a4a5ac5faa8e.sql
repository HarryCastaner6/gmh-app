-- Complete cleanup of Sophia Erik account (sophia@findyourmentor.com)
-- User ID: ff156976-c3a8-4dfc-9323-3899b6dbf1f6

-- Delete from all child tables first
DELETE FROM ip_tracking WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';
DELETE FROM notification_preferences WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';
DELETE FROM circle_members WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';
DELETE FROM mentor_verification_requests WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';
DELETE FROM user_interests WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';
DELETE FROM user_notifications WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';
DELETE FROM user_roles WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';
DELETE FROM affiliate_referrals WHERE referred_user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';
DELETE FROM memberships WHERE user_id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';

-- Delete from profiles table (this is what blocks auth.users deletion)
DELETE FROM profiles WHERE id = 'ff156976-c3a8-4dfc-9323-3899b6dbf1f6';