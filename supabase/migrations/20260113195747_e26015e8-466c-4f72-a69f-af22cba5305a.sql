-- Delete user harryfrometernal@gmail.com (id: 216e9fde-7bbc-4715-b4ef-9bc55cba5617)

-- Delete from all referencing tables
DELETE FROM ip_tracking WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM notification_preferences WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM user_notifications WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM user_roles WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM user_actions WHERE target_user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM mentor_verification_requests WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM circle_members WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM circle_subscriptions WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM circle_messages WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM circle_questions WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM circle_payments WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM circle_applications WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM circle_meeting_attendees WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM circle_images WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM guide_applications WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM memberships WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM affiliate_referrals WHERE referred_user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM affiliate_commissions WHERE affiliate_user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM affiliate_payout_requests WHERE affiliate_user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM mentor_swipes WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617' OR mentor_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM mentor_matches WHERE finder_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617' OR mentor_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM forum_memberships WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM group_memberships WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM council_members WHERE user_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';
DELETE FROM lumina_recommendations WHERE source_mentor_id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';

-- Delete the profile
DELETE FROM profiles WHERE id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';

-- Delete the auth user
DELETE FROM auth.users WHERE id = '216e9fde-7bbc-4715-b4ef-9bc55cba5617';