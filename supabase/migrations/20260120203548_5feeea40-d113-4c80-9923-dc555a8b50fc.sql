-- Complete user reset - with ip_tracking
-- Users: lori.falk@me.com (419b9c19-e31e-4b8e-980d-073406510567) 
--        sophia@findyourmentor.com (dc847a88-736c-426b-b826-d25a2f660643)

-- Delete ip_tracking first
DELETE FROM ip_tracking 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete notification preferences
DELETE FROM notification_preferences 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete circle memberships
DELETE FROM circle_members 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete circle applications
DELETE FROM circle_applications 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete circle messages
DELETE FROM circle_messages 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete circle questions
DELETE FROM circle_questions 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete circle images
DELETE FROM circle_images 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete mentor verification requests
DELETE FROM mentor_verification_requests 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete user roles
DELETE FROM user_roles 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete profile tags
DELETE FROM profile_tags 
WHERE profile_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete user notifications
DELETE FROM user_notifications 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete memberships
DELETE FROM memberships 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete affiliate referrals
DELETE FROM affiliate_referrals 
WHERE referred_user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete mentor swipes (as user or mentor)
DELETE FROM mentor_swipes 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643')
   OR mentor_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete mentor matches
DELETE FROM mentor_matches 
WHERE finder_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643')
   OR mentor_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete analytics events
DELETE FROM analytics_events 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete alpha feedback
DELETE FROM alpha_feedback_submissions 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete event RSVPs
DELETE FROM event_rsvps 
WHERE user_id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Finally delete profiles
DELETE FROM profiles 
WHERE id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');

-- Delete from auth.users
DELETE FROM auth.users 
WHERE id IN ('419b9c19-e31e-4b8e-980d-073406510567', 'dc847a88-736c-426b-b826-d25a2f660643');