-- Step 1: Transfer the circle ownership
UPDATE public.circles 
SET guide_id = '47aedf61-3536-4c9e-9445-d04672d998ef'
WHERE id = '8e7d232d-832a-425b-aeaa-73f4b56fdd41';

UPDATE public.circle_brain_config 
SET created_by = '47aedf61-3536-4c9e-9445-d04672d998ef'
WHERE circle_id = '8e7d232d-832a-425b-aeaa-73f4b56fdd41';

-- Step 2: Update nullable FKs to NULL
UPDATE public.academy_courses SET created_by = NULL WHERE created_by IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
UPDATE public.affiliate_payout_requests SET manually_approved_by = NULL WHERE manually_approved_by IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
UPDATE public.circle_applications SET reviewed_by = NULL WHERE reviewed_by IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
UPDATE public.circle_learning_materials SET created_by = NULL WHERE created_by IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
UPDATE public.circle_meetings SET created_by = NULL WHERE created_by IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
UPDATE public.circle_questions SET assigned_to_user_id = NULL WHERE assigned_to_user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
UPDATE public.circle_questions SET answered_by = NULL WHERE answered_by IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
UPDATE public.guide_applications SET reviewed_by = NULL WHERE reviewed_by IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
UPDATE public.mentor_verification_requests SET reviewed_by = NULL WHERE reviewed_by IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
UPDATE public.lumina_recommendations SET attributed_mentor_id = NULL WHERE attributed_mentor_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');

-- Step 3: Delete from all tables with user references
DELETE FROM public.ip_tracking WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.affiliate_commissions WHERE affiliate_user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.alpha_feedback_submissions WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.analytics_events WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_ai_usage WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_applications WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_meeting_attendees WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_questions WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_transactions WHERE mentor_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_transactions WHERE finder_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.digital_products WHERE mentor_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.documents WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.event_rsvps WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.feature_subscriptions WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.founders WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.guide_applications WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.lumina_recommendations WHERE source_mentor_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.lumina_recommendations WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.mentor_matches WHERE finder_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.mentor_matches WHERE mentor_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.mentor_swipes WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.mentor_swipes WHERE mentor_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.mentor_verification_requests WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.notification_preferences WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.payout_notifications WHERE affiliate_user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.profile_tags WHERE profile_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.user_course_progress WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.user_notifications WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.user_roles WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_members WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_subscriptions WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_messages WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_images WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_payments WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_content WHERE author_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.circle_conversation_highlights WHERE highlighted_by IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.council_members WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.memberships WHERE user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.affiliate_referrals WHERE referred_user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.commission_profiles WHERE mentor_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');
DELETE FROM public.affiliate_payout_requests WHERE affiliate_user_id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');

-- Step 4: Delete profiles
DELETE FROM public.profiles WHERE id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');

-- Step 5: Delete from auth.users
DELETE FROM auth.users WHERE id IN ('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622');