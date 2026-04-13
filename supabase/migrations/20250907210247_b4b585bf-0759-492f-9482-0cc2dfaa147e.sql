-- Update membership stats with realistic sample data first
UPDATE membership_stats 
SET 
  total_memberships_sold = 25,
  golden_circle_sold = 8,
  current_tier = 1,
  total_revenue_cents = 125000,
  total_commissions_paid_cents = 5000,
  updated_at = NOW();

-- Insert just a few analytics events
INSERT INTO analytics_events (user_id, event_type, event_data, session_id, page_url, created_at) VALUES
('47aedf61-3536-4c9e-9445-d04672d998ef', 'page_view', '{"page": "dashboard"}', 'session_1', '/dashboard', NOW() - INTERVAL '1 hour'),
('db548962-80b9-4d96-be2f-670233c2f622', 'user_action', '{"action": "swipe_right"}', 'session_2', '/browse', NOW() - INTERVAL '2 hours'),
('7a720644-3197-42a4-ae82-0afcff63762b', 'page_view', '{"page": "profile"}', 'session_3', '/profile', NOW() - INTERVAL '3 hours'),
('afdd6efd-4c21-408f-a781-1160e2c78bd5', 'mentor_match', '{"match_id": "test123"}', 'session_4', '/matching', NOW() - INTERVAL '4 hours'),
('d912bb4d-d416-47d2-bf79-e2df15f7261a', 'session_booking', '{"session_type": "regular"}', 'session_5', '/sessions', NOW() - INTERVAL '5 hours');

-- Insert a few mentorship sessions
INSERT INTO mentorship_sessions (mentor_id, mentee_id, scheduled_at, duration_minutes, session_type, status, created_at) VALUES
('47aedf61-3536-4c9e-9445-d04672d998ef', 'db548962-80b9-4d96-be2f-670233c2f622', NOW() + INTERVAL '1 day', 60, 'regular', 'scheduled', NOW() - INTERVAL '1 day'),
('7a720644-3197-42a4-ae82-0afcff63762b', 'db548962-80b9-4d96-be2f-670233c2f622', NOW() - INTERVAL '2 days', 60, 'regular', 'completed', NOW() - INTERVAL '2 days'),
('afdd6efd-4c21-408f-a781-1160e2c78bd5', 'db548962-80b9-4d96-be2f-670233c2f622', NOW() - INTERVAL '1 day', 90, 'regular', 'cancelled', NOW() - INTERVAL '1 day');